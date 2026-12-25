// One https GET that is safe to point at a stranger's link.
// It only connects to public addresses, and it checks the address it is about to connect to
// (not an earlier lookup), so a host name can't be switched to a private one in between.
// It never follows redirects: the caller decides, and each hop comes back through here.

import https from 'node:https';
import dns from 'node:dns';
import { BlockList, isIP } from 'node:net';

const USER_AGENT = 'Mozilla/5.0 (compatible; link-checker/1.0)';

// IANA special-purpose ranges. IPv6 is the other way round: only global unicast (2000::/3) is
// allowed, minus the parts that are reserved or that tunnel to an IPv4 address.
const PRIVATE_V4 = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
];
const RESERVED_V6 = [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]];
const blockedV4 = new BlockList();
for (const [net, bits] of PRIVATE_V4) blockedV4.addSubnet(net, bits, 'ipv4');
const globalV6 = new BlockList();
globalV6.addSubnet('2000::', 3, 'ipv6');
const blockedV6 = new BlockList();
for (const [net, bits] of RESERVED_V6) blockedV6.addSubnet(net, bits, 'ipv6');

export function isPublicAddress(address) {
  const family = isIP(address);
  if (family === 4) return !blockedV4.check(address, 'ipv4');
  if (family === 6) return globalV6.check(address, 'ipv6') && !blockedV6.check(address, 'ipv6');
  return false;
}

const failure = (code) => Object.assign(new Error(code), { code });

// url: a URL whose scheme and port the caller has already accepted.
// Resolves with { status, location, body }. The body is only read when maxBytes is set, and only that far.
// Rejects with an error whose `code` says why: ADDRESS_NOT_PUBLIC, ETIMEDOUT, or Node's own code.
// transport, port, resolve and isAllowed exist so tests can use a local server.
export function safeGet(url, {
  signal, timeoutMs = 15_000, maxBytes = 0,
  transport = https, port = 443, resolve = dns.lookup, isAllowed = isPublicAddress,
} = {}) {
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const publicLookup = (name, options, done) => resolve(name, { ...options, all: true }, (err, found) => {
    if (err) return done(err);
    const usable = found.filter((a) => isAllowed(a.address));
    if (!usable.length) return done(failure('ADDRESS_NOT_PUBLIC'));
    return options.all ? done(null, usable) : done(null, usable[0].address, usable[0].family);
  });

  return new Promise((resolvePromise, reject) => {
    // Node skips the lookup when the host is already an address, so check those here.
    if (isIP(host) && !isAllowed(host)) return reject(failure('ADDRESS_NOT_PUBLIC'));
    const req = transport.get({
      host, port, path: url.pathname + url.search, lookup: publicLookup, signal, agent: false,
      autoSelectFamilyAttemptTimeout: 3000, // Node's 250 ms default gives up on slow but healthy sites
      headers: { host: url.host, 'user-agent': USER_AGENT, accept: 'text/html,*/*;q=0.8' },
    });
    // Covers the whole exchange, so a server that drips bytes can't hold us.
    const timer = setTimeout(() => finish(reject, failure('ETIMEDOUT')), timeoutMs);
    const finish = (settle, value) => {
      clearTimeout(timer);
      settle(value);
      req.destroy();
    };
    req.on('error', (err) => finish(reject, err));
    req.on('response', (res) => {
      const reply = { status: res.statusCode, location: res.headers.location, body: '' };
      res.on('error', (err) => finish(reject, err));
      if (!maxBytes) return finish(resolvePromise, reply);
      const chunks = [];
      let size = 0;
      const done = () => finish(resolvePromise, { ...reply, body: Buffer.concat(chunks).subarray(0, maxBytes).toString('utf8') });
      res.on('data', (chunk) => {
        chunks.push(chunk);
        size += chunk.length;
        if (size >= maxBytes) done();
      });
      res.on('end', done);
    });
  });
}
