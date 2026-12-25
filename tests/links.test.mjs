import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtemp, mkdir, writeFile, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { checkLinks, collectLinks, readRobots, renderReport } from '../scripts/check-links.mjs';
import { isPublicAddress, safeGet } from '../scripts/safe-get.mjs';

const source = (url, where = 'row 1 sourceUrl') => ({ url, where, cites: true });

// A pretend internet: { 'https://host/path': status | [status, location] | { code } }. Anything else is a 404.
// robots.txt is missing unless listed, which means everything is allowed.
function pretendWeb(pages) {
  const asked = [];
  const get = async (url) => {
    asked.push({ url: url.href, at: performance.now() });
    const page = pages[url.href] ?? 404;
    if (page.code) throw Object.assign(new Error(page.code), { code: page.code });
    if (page.robots) return { status: 200, body: page.robots };
    const [status, location] = [page].flat();
    return { status, location, body: '' };
  };
  return { get, asked, urls: () => asked.map((a) => a.url) };
}

async function states(urls, pages, options = {}) {
  const web = pretendWeb(pages);
  const results = await checkLinks(urls.map((u) => source(u)), { get: web.get, gapMs: 0, dnsWorks: async () => true, ...options });
  return { web, results, states: results.map((r) => r.state) };
}

test('links are sorted into ok, dead and could not check', async () => {
  const cases = [
    ['https://a.example/ok', 200, 'ok'],
    ['https://a.example/404', 404, 'dead'],
    ['https://a.example/410', 410, 'dead'],
    ['https://a.example/401', 401, 'unchecked'],
    ['https://a.example/403', 403, 'unchecked'],
    ['https://a.example/429', 429, 'unchecked'],
    ['https://a.example/500', 500, 'unchecked'],
    ['https://a.example/slow', { code: 'ETIMEDOUT' }, 'unchecked'],
    ['https://a.example/tls', { code: 'CERT_HAS_EXPIRED' }, 'unchecked'],
    ['https://a.example/dns', { code: 'EAI_AGAIN' }, 'unchecked'],
    ['https://a.example/odd', { code: 'HPE_INVALID_CONSTANT' }, 'unchecked'],
    ['https://gone.example/page', { code: 'ENOTFOUND' }, 'dead'],
  ];
  const { results } = await states(cases.map(([u]) => u), Object.fromEntries(cases));
  assert.deepEqual(results.map((r) => [r.link, r.state]), cases.map(([u, , want]) => [u, want]));
});

test('a machine with no working domain lookup never calls a link dead', async () => {
  const offline = await states(['https://gone.example/page'], { 'https://gone.example/page': { code: 'ENOTFOUND' } }, { dnsWorks: async () => false });
  assert.deepEqual(offline.states, ['unchecked']);
  assert.match(offline.results[0].reason, /lookup is not working here/);
});

test('weak sources: search pages, news redirects and bare home pages', async () => {
  const search = [
    'https://www.google.com/search?q=ai', 'https://www.google.ca/search?q=ai', 'https://news.google.com/search?q=ai',
    'https://www.bing.com/news/search?q=ai', 'https://duckduckgo.com/?q=ai', 'https://search.yahoo.com/search?p=ai',
    'https://news.google.com/rss/articles/CBMi123', 'https://www.google.com/url?q=https://a.example/',
    'https://vertexaisearch.cloud.google.com/grounding-api-redirect/abc',
  ];
  const { results, web } = await states(search, {});
  assert.deepEqual(new Set(results.map((r) => r.state)), new Set(['weak']));
  assert.deepEqual(web.urls(), [], 'no need to open these to judge them');

  const pages = { 'https://a.example/': 200, 'https://b.example/en/': 403, 'https://c.example/': { code: 'ENOTFOUND' }, 'https://d.example/news/1': [301, '/'], 'https://google.example/search': 200 };
  const homes = await states(Object.keys(pages), { ...pages, 'https://d.example/': 200 });
  assert.deepEqual(homes.states, ['weak', 'weak', 'dead', 'weak', 'ok']);
  assert.match(homes.results[1].reason, /could not check it: 403/);

  const [own] = await checkLinks([{ url: 'https://a.example/', where: 'row 1 website', cites: false }], { get: pretendWeb(pages).get, gapMs: 0 });
  assert.equal(own.state, 'ok', "an organisation's own website field is meant to be a home page");
});

test('redirects are followed a few times, and only to https pages on normal ports', async () => {
  const { results } = await states(['https://a.example/moved', 'https://a.example/gone', 'https://a.example/loop', 'https://a.example/plain', 'https://a.example/port'], {
    'https://a.example/moved': [302, 'https://b.example/new'], 'https://b.example/new': 200,
    'https://a.example/gone': [301, '/nothing-here'],
    'https://a.example/loop': [302, '/loop'],
    'https://a.example/plain': [301, 'http://a.example/plain'],
    'https://a.example/port': [301, 'https://a.example:8443/'],
  });
  assert.deepEqual(results.map((r) => r.state), ['ok', 'dead', 'unchecked', 'unchecked', 'unchecked']);
  assert.match(results[2].reason, /too many times/);
  assert.match(results[3].reason, /not an https link/);
  assert.match(results[4].reason, /unusual port/);
});

test('links we refuse are never requested', async () => {
  const { states: got, web } = await states(['http://a.example/', 'file:///etc/passwd', 'https://user:pw@a.example/', 'https://a.example:22/', 'nonsense', `https://a.example/${'x'.repeat(3000)}`, ['https://a.example/'], null], {});
  assert.deepEqual(new Set(got), new Set(['unchecked']));
  assert.deepEqual(web.urls(), []);
});

test('robots.txt is respected on every hop', async () => {
  const { states: got, web } = await states(['https://a.example/private/x', 'https://a.example/open', 'https://b.example/jump', 'https://broken.example/x'], {
    'https://a.example/robots.txt': { robots: 'User-agent: *\nDisallow: /private/' },
    'https://a.example/open': 200,
    'https://b.example/jump': [302, 'https://a.example/private/y'],
    'https://broken.example/robots.txt': 503,
  });
  assert.deepEqual(got, ['unchecked', 'ok', 'unchecked', 'unchecked']);
  assert.ok(!web.urls().some((u) => u.includes('/private/') || u === 'https://broken.example/x'));
  assert.equal(web.urls().filter((u) => u === 'https://a.example/robots.txt').length, 1, 'read once per site');
});

test('robots rules: longest match wins, wildcards, our own group beats the general one', () => {
  const allows = readRobots('User-agent: other\nDisallow: /\n\nUser-agent: *\nDisallow: /a/ # note\nAllow: /a/b\nDisallow: /*.pdf$\nDisallow: /q*x*y\nDisallow:');
  for (const [target, want] of [['/', true], ['/a/', false], ['/a/b/c', true], ['/docs/x.pdf', false], ['/docs/x.pdf?v=1', true], ['/q1x2y3', false], ['/q1y', true]]) {
    assert.equal(allows(target), want, target);
  }
  assert.equal(readRobots('User-agent: *\nDisallow: /\n\nUser-agent: Link-Checker\nDisallow: /no')('/yes'), true);
  assert.equal(readRobots('<html>not robots: at all</html>')('/x'), true);
});

test('one site gets at most one request per gap, redirects included, while other sites run alongside', async () => {
  const pages = { 'https://b.example/jump': [302, 'https://a.example/3'] };
  const urls = ['https://a.example/1', 'https://a.example/2', 'https://b.example/jump'];
  for (const n of [1, 2, 3]) pages[`https://a.example/${n}`] = 200;
  for (let i = 0; i < 15; i++) { urls.push(`https://site${i}.example/x`); pages[urls.at(-1)] = 200; }
  const start = performance.now();
  const { web, states: got } = await states(urls, pages, { gapMs: 60 });
  const took = performance.now() - start;
  assert.deepEqual(new Set(got), new Set(['ok']));
  const times = web.asked.filter((a) => a.url.startsWith('https://a.example/')).map((a) => a.at);
  assert.equal(times.length, 4);
  // The gap runs from turn to turn, so allow a little for the time between a turn and its request.
  for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] >= 55, `gap ${i} was ${times[i] - times[i - 1]} ms`);
  assert.ok(took < 60 * web.asked.length / 2, `hosts ran side by side (${took} ms)`);
});

test('the overall time limit ends the run and says so', async () => {
  const hang = (url, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
  // Something has to keep the process alive while every request hangs.
  const alive = setInterval(() => {}, 1000);
  const results = await checkLinks([source('https://a.example/1'), source('https://a.example/2'), source('https://b.example/1')], { get: hang, timeLimitMs: 50 });
  clearInterval(alive);
  assert.deepEqual(results.map((r) => [r.state, r.reason]), Array(3).fill(['unchecked', 'ran out of time']));
});

test('repeated links are opened once and very long lists are cut off', async () => {
  const { results, web } = await states(['https://a.example/x', 'https://a.example/x#part'], { 'https://a.example/x': 200 });
  assert.equal(results.length, 1);
  assert.equal(results[0].where.length, 2);
  assert.equal(web.urls().filter((u) => u.endsWith('/x')).length, 1);

  const many = await states(Array.from({ length: 502 }, (_, i) => `https://a.example/${i}`), {});
  assert.equal(many.states.filter((s) => s === 'unchecked').length, 2);
});

test('links are found in every kind of submission', async () => {
  const base = await mkdtemp(path.join(tmpdir(), 'ct-links-'));
  const put = async (id, file, content) => {
    await mkdir(path.join(base, 'submissions', id), { recursive: true });
    await writeFile(path.join(base, 'submissions', id, file), typeof content === 'string' ? content : JSON.stringify(content));
  };
  await put('T-01', 'rows.json', [{ website: 'https://a.example/', sourceUrl: 'https://a.example/1', note: 'https://not-a-source.example/' }, null, {}]);
  await put('T-02', 'entries.json', [{ sources: [{ url: 'https://a.example/1' }, null] }, { sources: 'x' }]);
  await put('T-03', 'media.json', [{ file: 'a.png', sources: ['https://a.example/1'] }, { file: 'https://a.example/a.mp4' }]);
  await put('T-04', 'doc.md', [
    'See [wiki](https://en.wikipedia.org/wiki/Model_(AI)), <https://a.example/1> and https://a.example/2.',
    '[ref]: https://a.example/3 "Title"', 'Run `curl https://code.example/`.', '```', 'https://code.example/', '```', '[old](http://a.example/4)',
  ].join('\n'));
  await put('T-05', 'rows.json', '{"sourceUrl": "\u001b[31m::error::oops"');
  await mkdir(path.join(base, 'submissions', 'T-06'));
  await symlink('/dev/zero', path.join(base, 'submissions', 'T-06', 'rows.json'));

  const table = { eval: 'sourced-table', table: { urlFields: ['website', 'sourceUrl'] } };
  assert.deepEqual(await collectLinks({ id: 'T-01', ...table }, base), [
    { url: 'https://a.example/', where: 'row 1 website', cites: false }, { url: 'https://a.example/1', where: 'row 1 sourceUrl', cites: true },
  ]);
  assert.deepEqual((await collectLinks({ id: 'T-02', eval: 'lexicon' }, base)).map((l) => [l.url, l.where]), [['https://a.example/1', 'entry 1 source 1'], [undefined, 'entry 1 source 2']]);
  assert.deepEqual((await collectLinks({ id: 'T-03', eval: 'media' }, base)).map((l) => [l.url, l.where, l.cites]), [['https://a.example/1', 'item 1 source 1', true], ['https://a.example/a.mp4', 'item 2 file', false]]);
  assert.deepEqual((await collectLinks({ id: 'T-04', eval: 'doc', doc: { file: 'doc.md' } }, base)).map((l) => [l.where, l.url]), [
    ['line 1', 'https://en.wikipedia.org/wiki/Model_(AI)'], ['line 1', 'https://a.example/1'], ['line 1', 'https://a.example/2'],
    ['line 2', 'https://a.example/3'], ['line 7', 'http://a.example/4'],
  ]);
  assert.deepEqual(await collectLinks({ id: 'T-09', eval: 'report' }, base), []);
  await assert.rejects(collectLinks({ id: 'T-05', ...table }, base), { message: 'submissions/T-05/rows.json: not valid JSON' });
  await assert.rejects(collectLinks({ id: 'T-06', ...table }, base), /file not found/);
});

test('the report cannot carry terminal codes or GitHub commands', async () => {
  const nasty = [
    'https://a.example/\u001b[2J\u009b31m', 'https://a.example/x\n::error::boo', 'https://a.example/##[error]boo', 'https://a.example/?q=\r\n##[set-env name=A]b',
    'https://\u202e.example/', '::set-output name=x::y', '##[command]rm',
  ];
  const { results } = await states(nasty, Object.fromEntries(nasty.map((u) => [u, 404])));
  const text = renderReport('T-01', results);
  assert.match(text, /^[\x20-\x7e\n]*$/);
  assert.doesNotMatch(text, /##\[/);
  assert.ok(text.split('\n').every((line) => !line.trim().startsWith('::')));
  assert.match(text, /\d dead/);
});

test('only public addresses count as public', () => {
  for (const a of ['8.8.8.8', '140.82.112.3', '2606:4700::1111', '2a00:1450:4001::1']) assert.ok(isPublicAddress(a), a);
  for (const a of ['127.0.0.1', '10.1.2.3', '172.16.0.1', '172.31.255.255', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1', '255.255.255.255',
    '::1', '::', 'fe80::1', 'fe80::1%eth0', 'fc00::1', 'fd12::1', 'ff02::1', '::ffff:127.0.0.1', '::ffff:8.8.8.8', '64:ff9b::7f00:1', '2002:7f00:1::', '2001:db8::1', '2001::1', 'localhost', '']) {
    assert.ok(!isPublicAddress(a), a);
  }
});

// These use a real local server over plain http, with the address check told to let it through.
async function withServer(handler, run) {
  const asked = [];
  const server = http.createServer((req, res) => { asked.push(req.url); handler(req, res); });
  await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
  const local = { transport: http, port: server.address().port, resolve: (host, options, done) => done(null, [{ address: '127.0.0.1', family: 4 }]) };
  try {
    await run(local, asked);
  } finally {
    server.closeAllConnections();
    await new Promise((closed) => server.close(closed));
  }
}

test('requests never reach a private address, by name or by number', async () => {
  await withServer((req, res) => res.end('secret'), async (local, asked) => {
    const refused = { code: 'ADDRESS_NOT_PUBLIC' };
    await assert.rejects(safeGet(new URL('https://looks-public.example/'), local), refused);
    for (const host of ['127.0.0.1', '0x7f.1', '2130706433', '[::1]', '[::ffff:127.0.0.1]', '169.254.169.254']) {
      await assert.rejects(safeGet(new URL(`https://${host}/`), local), refused, host);
    }
    // The same rule holds after a redirect, because every hop goes through safeGet.
    const get = (url, options) => (url.pathname === '/robots.txt' ? { status: 404 }
      : url.hostname === 'a.example' ? { status: 302, location: 'https://169.254.169.254/latest/meta-data/' } : safeGet(url, { ...options, ...local }));
    const [result] = await checkLinks([source('https://a.example/x')], { get, gapMs: 0 });
    assert.deepEqual([result.state, result.reason], ['unchecked', 'points to a private or reserved address']);
    assert.deepEqual(asked, []);
  });
});

test('it connects only to the addresses that passed the check', async () => {
  await withServer((req, res) => res.end('hi'), async (local, asked) => {
    const resolve = (host, options, done) => done(null, [{ address: '10.0.0.1', family: 4 }, { address: '127.0.0.1', family: 4 }]);
    const reply = await safeGet(new URL('https://mixed.example/'), { ...local, resolve, isAllowed: (a) => a === '127.0.0.1' });
    assert.equal(reply.status, 200);
    assert.deepEqual(asked, ['/']);
  });
});

test('replies are capped in size and time, and redirects are handed back unfollowed', async () => {
  const handler = (req, res) => {
    if (req.url === '/huge') { res.write('x'.repeat(1000)); return void setInterval(() => res.write('x'.repeat(100_000)), 1).unref(); }
    if (req.url === '/drip') { res.write('x'); return; }
    if (req.url === '/moved') return void res.writeHead(302, { location: '/huge' }).end();
    if (req.url === '/silent') return;
    res.end(JSON.stringify([req.headers.host, req.headers['user-agent']]));
  };
  await withServer(handler, async (local, asked) => {
    const get = (p, options) => safeGet(new URL(p, 'https://a.example/'), { ...local, isAllowed: () => true, ...options });
    assert.equal((await get('/huge', { maxBytes: 5000 })).body.length, 5000);
    assert.deepEqual(await get('/huge'), { status: 200, location: undefined, body: '' });
    await assert.rejects(get('/drip', { maxBytes: 5000, timeoutMs: 100 }), { code: 'ETIMEDOUT' });
    await assert.rejects(get('/silent', { timeoutMs: 100 }), { code: 'ETIMEDOUT' });
    await assert.rejects(get('/silent', { signal: AbortSignal.timeout(50) }));
    assert.deepEqual(await get('/moved'), { status: 302, location: '/huge', body: '' });
    assert.equal(asked.filter((u) => u === '/huge').length, 2, 'only the two direct requests');
    assert.deepEqual(JSON.parse((await get('/hello', { maxBytes: 5000 })).body), ['a.example', 'Mozilla/5.0 (compatible; link-checker/1.0)']);
  });
});
