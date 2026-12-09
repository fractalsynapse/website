# Fractal Synapse website

Fractal Synapse’s public website serves the company and project pages, public benefit objectives, contact and investor inquiries, and the mini prospectus. It reads published governance from a configured Teamseed instance. Teamseed owns member sign-in, decisions, and the underlying governance records.

## Run locally

Start the website, its inquiry database, and its local mail inbox with Docker Compose.

```sh
docker compose up --build --wait
```

Open the [website](http://127.0.0.1:4322) or the [inquiry inbox](http://127.0.0.1:18085). The website and Teamseed use separate databases and delivery workers. The corporate pages and inquiry forms remain available during a governance service outage. Visitors can retry required governance reads at the same address.

For a website connected to an existing Teamseed installation, set the origins in a local `.env` file. The API origin must be reachable from inside the website container.

| Setting | Purpose |
| --- | --- |
| `WEBSITE_ORIGIN` | Public website origin used for same-origin inquiry submissions. |
| `WEBSITE_PORT` | Loopback port published by Compose. Change the port in `WEBSITE_ORIGIN` with it. |
| `TEAMSEED_PUBLIC_API_ORIGIN` | Teamseed API origin reachable from inside the website container. |
| `TEAMSEED_BROWSER_ORIGIN` | Teamseed origin reachable by a visitor’s browser. |
| `WEBSITE_MAIL_PORT` | Loopback port for the website’s local Mailpit inbox. |

In Teamseed’s Organization settings, select **Use your website** after configuring the public reader origin. The website handles citation destinations and streams public knowledge packs from Teamseed. The API client only sends the selected public operation inputs.

## Run with Teamseed locally

Use the combined configuration when both applications run on the same machine. It reads the two checkouts, starts one Compose project, and keeps each application’s data in its own volumes. The website reaches Teamseed on the internal network while browsers sign in on Teamseed’s loopback port. [Compose include](https://docs.docker.com/reference/compose-file/include/)

```sh
TEAMSEED_PUBLIC_READER_ORIGIN=http://127.0.0.1:4322 \
  docker compose -p fractal-synapse -f compose.yaml -f compose.fractal-synapse.yaml up --build --wait
```

Open the [website](http://127.0.0.1:4322) and the [Teamseed portal](http://127.0.0.1:4321). Set `WEBSITE_TEAMSEED_CHECKOUT` if Teamseed is elsewhere. When changing the website’s address, set `WEBSITE_ORIGIN` and `TEAMSEED_PUBLIC_READER_ORIGIN` to the same new origin. A fresh Teamseed database opens founding setup. The website deployment owns the local Platfolio broker configuration. For an existing Fractal Synapse installation, follow the [data transfer and rollback procedure](docs/inquiry-cutover.md) and use its existing Compose project name to retain the original Teamseed volumes.

The [Fractal Synapse deployment](deployment/fractal-synapse/) owns the override, branding seed, public edition fixtures, and local broker realms. The generic Teamseed checkout owns authentication and governance. To seed a disposable Fractal Synapse demo, add these entries to the website’s local `.env` before running the combined stack.

```dotenv
TEAMSEED_DEMO_WORKSPACE_ID=ws_fractal_synapse
TEAMSEED_DEMO_ACCOUNTS_CONTAINER_FILE=/app/deployment/fractal-synapse/fixtures/demo-accounts.json
FRACTAL_SYNAPSE_PRIMARY_REALM=../fractalsynapse-website/deployment/fractal-synapse/keycloak/teamseed-realm.json
```

For a retained installation, preserve the original realm and database, omit the demo account settings, and rehearse the upgrade on a backup. Select **Use your website** in Organization settings to activate the corporate citation address. Use **Branding** to replace the seeded images and **Sign-in options** to update the heading, choices, and guidance. [Portal origin migration](../../teamseed/docs/split-phase-6-review.md#local-deployment-and-portal-origin)

The local release pairs this website with Teamseed build `9ee94148e4cbce32d4ca12063a0b987821a4f7b3`. The website builds with a checked-in route table from its approved Teamseed sitemap. When updating Teamseed, record the new build and regenerate the table with `node scripts/pin-teamseed-routes.mjs` followed by the exact Teamseed contract commit. The generator verifies coverage of the previously released member bookmarks. [Route pin](packages/contracts/src/teamseed-route-pin.json) · [Bookmark behavior](docs/legacy-member-links.md)

## Verify

Use Node 24 for the local checks and Chromium for browser acceptance.

```sh
npm ci
npx playwright install chromium
npm test
npm run build
npm run audit
```

The audit uses the sibling Teamseed checkout and the shared single-stack runner. It starts one disposable Compose project with both applications and removes its test data on exit. Set `WEBSITE_TEAMSEED_CHECKOUT` if Teamseed is in another directory. [Split review](docs/website-split-review.md) · [Design index](docs/design-index.md) · [Contract lock](docs/contract-lock.json)
