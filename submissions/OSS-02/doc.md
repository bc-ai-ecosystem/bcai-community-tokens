# OSS-02: Deploy plan for Umami, the first open source tool BC + AI should run

## The tool and what it replaces

The tool is Umami, a privacy friendly web analytics platform. It tracks page views, referrers, countries and traffic sources without cookies, fingerprinting or cross site tracking. Today we answer "is anyone reading this?" with two half tools: the GitHub repo traffic page for the token repos, and whatever free tier of Google Analytics we get dragged into when someone wants numbers for the newsletter. Neither is ours. Both phone home to ad tech companies. And every time we say "we respect privacy" while shipping a Google tag, we spend a little credibility.

Umami replaces that mess with one service we control. One small script tag on any BC + AI page, and all traffic data lands in our own database. No consent banner needed for most casual analytics because Umami does not store personal identifiers by design. It is MIT licensed, the source is at [source repo](https://github.com/umami-software/umami), and it runs happily on a tiny server.

Why this one first? Because it is low stakes, cheap, has no outgoing email (so no deliverability headaches), needs almost no maintenance once installed, and gives every other BC + AI project a clean way to measure whether anything we ship is actually used. It is the boring infrastructure win that makes everything else easier.

## What it costs to run

I would host it on a Canadian VPS from any provider with datacentres in Canada, or more simply on a small managed Postgres plus a PaaS container. The cheapest honest option is one unmanaged VPS:

- A small VPS (1 GB RAM, 1 CPU) from a Canadian provider runs about CAD 6 to 10 per month. Umami's own docs say it needs very little: the app runs on Node.js with PostgreSQL, and both fit in under 512 MB of RAM for our traffic levels.
- The domain we already own points at it via a CNAME or A record. No extra cost.
- Backups are one nightly dump to object storage, roughly CAD 1 per month at our data size.

Total realistic running cost: about CAD 7 to 12 per month. That is less than a coffee and well inside what the community token fund raises for infrastructure. If we would rather not touch a VPS, the same stack deploys on Railway or Fly.io for roughly USD 5 to 7 per month, but I prefer the Canadian VPS because the data then sits in a Canadian datacentre, which simplifies the privacy conversation below.

## How to deploy it

The whole install is two commands and one config file, straight from the official docs:

1. Get a small VPS with Ubuntu 22.04 or Debian 12 and point a subdomain like analytics.bcai.ca at it. The official installation guide is here: [official install guide](https://umami.is/docs/install)
2. Install Node.js 18+ and PostgreSQL on the box, then follow the "Self Host" section of the install docs exactly: create the database, run the SQL migration from the repo, set the DATABASE_CONNECTION_URI environment variable, and start the app with the official Docker image or `npm start`. The Docker path is the least painful: one `docker compose` file lifted from [docker-compose.yml](https://github.com/umami-software/umami/blob/master/docker-compose.yml) brings up both services.
3. Put Caddy or nginx in front with TLS via Let's Encrypt so the tracking script is served over HTTPS. Umami does not terminate TLS itself; that is the proxy's job.
4. Create the admin account, add a website in the dashboard, copy the tracking script snippet, and drop it into whatever page we want to measure. The quick start for adding a site is here: [quick start](https://umami.is/docs/quick-start)

That is genuinely the whole weekend. Time estimate for a volunteer with some ops experience: one evening for the VPS and TLS, one hour for Umami itself, one hour to test the script tag on a staging page. The docs at [Umami docs](https://umami.is/docs) are short and honest about what the tool does and does not do.

Boring parts covered properly:

- Updates: `docker compose pull && docker compose up -d` pulls the new image. Do it monthly, or subscribe to GitHub releases for the umami-software/umami repo. There is no migration pain in practice because migrations run automatically on startup.
- Backups: a nightly cron job running `pg_dump` from the container to an offsite bucket. Restore is `psql < dump.sql`. Test the restore once before you trust it.

## Data and privacy

Where member data lives: inside Umami, on our own VPS, in a PostgreSQL database in a Canadian datacentre. That is the point. We are not sending BC + AI traffic to Mountain View or Dublin.

What Canadian law asks of us here: PIPA (federal) and its provincial cousin PIPA in BC ask that we collect only what we need, tell people we are collecting it, keep it secure, and not keep it forever. Umami fits this shape unusually well:

- We collect no names, emails or cookies. The data is aggregate: page, referrer, country, device type, day. That is the minimum needed to answer "is this useful?"
- We should still add a one line privacy note on any page carrying the script, linking to our privacy page and naming Umami as the analytics tool. Consent is not strictly required for anonymous aggregate analytics under PIPA's "reasonable person" standard, but transparency costs us nothing and keeps us honest.
- Retention: set a cron job or SQL trigger that deletes rows older than 12 months. Aggregate counts outlive individuals, and we should say so publicly.

The one thing to watch: if we ever add Umami's "identify" feature to tie sessions to logged in members, the data becomes personal under PIPA and we would need consent plus a stated purpose. My recommendation is never to enable it. Keep analytics anonymous and this whole section stays easy.

## Who looks after it

One volunteer ops person, roughly two hours per month:

- Monthly: run the update command above (10 minutes).
- Nightly: automated backup, checked weekly by glancing at the dump file size (5 minutes a week).
- Ad hoc: if the VPS provider sends an invoice or a security notice, forward it to the community fund contact.

There is no on call rotation because there is nothing that pages you. If the box dies, we restore from last night's dump onto a new VPS in under an hour. That is the entire commitment. The current owner candidate is whoever claimed the infra slot on the board; if nobody steps up within a month, we shrink back to GitHub traffic stats and try again next season.

## How to back out

The back-out plan matters more than the install, because it proves this is reversible:

1. Export: `pg_dump` gives us one portable SQL file, or the Umami API at [API docs](https://umami.is/docs/api) lets us pull daily aggregate counts as JSON for a permanent record independent of the database engine.
2. Remove: stop the container, drop the DNS record for the analytics subdomain, delete the tracking script snippet from any page. The site keeps working; we just stop counting.
3. Return to what we use now: GitHub repo traffic remains available at all times as the fallback, and if we ever want a hosted service again, the exported JSON restores into anything that takes daily counts.

Nothing about this plan locks us in, no credentials are stored anywhere except the VPS provider account (which belongs to the community fund, not to me), and nothing touches existing BC + AI systems: we deploy to a fresh subdomain and only add one script tag when we are ready.