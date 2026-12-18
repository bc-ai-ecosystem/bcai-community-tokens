# OSS-01 review notes

This is an evaluation shortlist, not a procurement or migration plan. Release dates refer to stable releases on the linked upstream projects or the upstream release post; beta releases do not count. License and paid-feature caveats still need a check for the exact edition used before adoption. Hosting, upgrades, support, moderation, backups and email delivery can cost more than the replaced subscription.

Start with a reversible sandbox and dummy data. Test export, restore and the actual workflow before moving member, newsletter, ticketing or financial data. No service has been deployed, no data has been migrated and no vendor has been contacted.

## First tests I'd actually run

1. **LittleLink:** build a static page from public links in a disposable staging folder. Compare it to the existing page; do not move the real links.
2. **Umami:** on a sandbox with PostgreSQL, send synthetic page views and one test conversion. Compare event counts and try a restore before considering any live traffic.
3. **Defer Mautic:** email deliverability, database upkeep and scheduled workers make it a poor first pilot for a small team.

The MacBook Pro drafted the pilot recommendations from the official-source research; the release data and operating caveats were reviewed independently. No M2 output was used in the final shortlist because its answer did not finish within the requested output limit.

- Release dates are YYYY-MM-DD from official project releases. The latest marked release was used except where a publisher-specific stable channel was clearer. In particular, listmonk's API suggested a beta; [v6.2.0](https://github.com/knadh/listmonk/releases/tag/v6.2.0) is the latest listed non-beta release. [pretix independently announces 2026.10.1](https://pretix.eu/about/en/blog/20261210-release-2026-10-1/), and [BookStack's project blog](https://www.bookstackapp.com/blog/bookstack-release-v26-12/) is authoritative after its move to Codeberg.
- Self-hosting does not imply a free email transport, payment processing, backup, security patching or uptime. The selections have not been deployed against BC + AI's real workflows.
- Rallly is a candidate only if a single registered organizer is sufficient; the [publisher asks multi-user installations to purchase a licence](https://support.rallly.co/self-hosting/licensing). SuiteCRM is explicitly the 7.x line; this is not a recommendation to start on or migrate to that line without checking current support.
- The application licence and deployment-template licence can differ; [Plausible Analytics](https://github.com/plausible/analytics) is AGPL while its [community-edition deployment repository](https://github.com/plausible/community-edition) is MIT.

## Deployment sources

- [Hi.Events](https://hi.events/docs), [pretix](https://docs.pretix.eu/self-hosting/installation/docker_smallscale/), [listmonk](https://listmonk.app/docs/installation/), [Mautic](https://docs.mautic.org/en/7.0/getting_started/how_to_install_mautic.html)
- [EspoCRM](https://docs.espocrm.com/administration/server-configuration/), [SuiteCRM](https://docs.suitecrm.com/admin/installation-guide/downloading-installing/), [HeyForm](https://docs.heyform.net/open-source/self-hosting)
- [Plausible](https://plausible.io/self-hosted-web-analytics), [Umami](https://docs.umami.is/docs/install), [Easy!Appointments](https://easyappointments.org/docs.html), [Rallly](https://support.rallly.co/self-hosting/introduction)
- [Zulip](https://zulip.readthedocs.io/en/stable/production/requirements.html), [BookStack](https://www.bookstackapp.com/docs/admin/installation/), [Wiki.js](https://docs.requarks.io/install/requirements)
- [PeerTube](https://docs.joinpeertube.org/install/any-os), [LittleLink](https://littlelink.io/), [LinkStack](https://linkstack.org/docker/), [Node-RED](https://nodered.org/docs/getting-started/docker)
- [Gitea](https://docs.gitea.com/installation/install-with-docker/), [Nextcloud](https://docs.nextcloud.com/server/latest/admin_manual/installation/system_requirements.html), [Documenso](https://docs.documenso.com/docs/self-hosting)
