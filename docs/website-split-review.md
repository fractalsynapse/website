# Fractal Synapse website split review

The website checkout and its ignored Teamseed reference both start at the released `c30e6c7` tree. Use the [website workflow proposal](workflows.md#website-workflows-for-the-repository-split) with the released public catalog below. This packet proposes the website’s first independent contract and verifies the inherited lock separately.

## Website and Teamseed interfaces

The approved contracts list the site-owned routes and operations and the four Teamseed operations they consume. [Sitemap](sitemap.yaml) · [OpenAPI](openapi.yaml) · [MCP boundary](mcp.yaml)

| Visitor task | Website responsibility | Teamseed dependency |
| --- | --- | --- |
| Learn about Fractal Synapse and its projects | Keep corporate pages, benefits, descriptions, wordmark, project destinations, navigation, and approved artwork. | **Sign in** opens `/sign-in` on the configured Teamseed browser origin. |
| Find governance documents | Preserve `/record` filters, shelves, and saved return path. Render the authorized public list. | `GET /api/v1/public/records` |
| Read and cite a book or decision | Keep `/record/{slug}`, `/record/{slug}/versions/{versionId}`, citation paths, and section anchors. Distinguish public 404 from temporary upstream failure. | `GET /api/v1/public/records/{slug}`, with the version query for the exact edition |
| Export public knowledge | Keep the shelf selection and manifest review on the website. Stream Teamseed’s response bytes and download headers. | `GET /api/v1/public/knowledge-export/preview` and `GET /api/v1/public/knowledge-export` |
| Sign in and resume a task | Send **Check membership** from Get involved to `/sign-in?continue=%2Fwork%2Faccount%2Fmembership` on Teamseed and retain the Platfolio provider choice on the project link. The corporate home remains readable with an active Teamseed session. | Teamseed handles the session, validates continuations, and checks record authority. Recover sign-in can send a visitor to the site’s `/get-involved?topic=account_access#contact`. |
| Send a contact or investor inquiry | Serve the forms and prospectus, save the reference, and deliver to the configured inbox. On transfer, preserve pending deliveries and retry receipts. | Teamseed keeps investor membership invitations and admission. |

The four anonymous reads retain their paths, request parameters, response statuses, and successful response schemas from the released `c30e6c7` baseline through Teamseed’s Phase 3 lock. The shared problem schema gained an optional field used by chamber administration. The website reader uses the public response statuses for its fallback and retry states. Pin and verify the exact Teamseed build and OpenAPI revision during integrated acceptance. The website uses distinct settings for its canonical origin, the server-to-server Teamseed API origin, and the human-facing Teamseed browser origin. Read public projections on demand. Preserve pathname, query, and fragment where the existing link uses them. Keep authentication and private MCP connections on Teamseed. [Released public API reference](https://github.com/fractalsynapse/teamseed/blob/c30e6c759860bc5a48fae444aeb08d3510f62d31/docs/openapi.yaml) · [Current Teamseed lock](../../teamseed/docs/contract-lock.json) · [Astro on-demand rendering](https://docs.astro.build/en/guides/on-demand-rendering/)

The website OpenAPI preserves the site, inquiry, and prospectus operations and exposes the same download address to the visitor. All five shelf IDs and the inquiry write headers and receipt shape match Teamseed’s released contract. Teamseed remains the source for both the preview and the download, each with its own visibility cutoff. Pass the download body and headers through the website. Before headers, a failed upstream connection yields an unavailable response. After headers, a failed stream ends the transfer. A new request uses a new cutoff. Teamseed serves the governance MCP endpoint.

## Visual handoff

All 86 unique PNGs indexed for the website surfaces and the prospectus PDF match the released tree byte for byte. When a link changes hosts, keep its approved label, layout, and artwork and assert the destination in the browser. Read each reference’s actual dimensions, including the released 1280 and 358 pixel cases. The two current-reader objective references with no compact image remain desktop references. Check their compact interactions and include them in the new artwork review if a compact reference is added. [Approved public page catalog](design-index.md#public-site-and-sign-in)

| Page | Wide / compact references | Acceptance fixture and interaction to carry forward |
| --- | ---: | --- |
| [Public Home](design-index.md#home) | 2 / 2 | Anonymous Fractal Synapse visitor. Open the published objective and the corporate navigation, verify the Goals diagram, and use Sign in on Teamseed. Capture the same site with a Teamseed session to verify independent home navigation. |
| [What we do](design-index.md#what-we-do) | 1 / 1 | Anonymous visitor. Verify the live Platfolio site, the source link, and provider-specific sign-in destination. |
| [Purpose](design-index.md#purpose) | 1 / 1 | Anonymous reader with three published objectives. Follow the approved title to its book. |
| [Cooperative](design-index.md#cooperative) | 1 / 1 | Anonymous visitor. Follow Explore membership and the authorized published governance link. |
| [Membership](design-index.md#membership) | 1 / 1 | Anonymous visitor. Follow Get involved and the separate investor information link. |
| [Governance documents](design-index.md#public-record) | 5 / 5 | Anonymous reader with the released catalog and the supplier before-publication and after-withdrawal fixtures. Filter, paginate, select shelves, read the manifest, and verify the stream’s complete bytes and disposition. |
| [Current reader](design-index.md#public-edition) | 11 / 9 | Anonymous reader across the published books and decision versions. Open a heading anchor, navigate parents and children, and copy the exact public citation. Exercise the current supplier edition before and after publication and the decision before and after withdrawal of its related book. |
| [Exact reader](design-index.md#public-version) | 5 / 5 | Anonymous reader with old and new supplier editions and the exact objective. Open an independently visible historical edition and verify the generic 404 after withdrawal of its exact link. |
| [Get involved](design-index.md#get-involved) | 10 / 10 | Anonymous visitor with the default or preselected inquiry topic. Verify validation, pending, retry, rate limit, and saved receipt states. Follow Check membership and the recovery handoff across origins. |
| [Investor inquiries](design-index.md#investor-inquiries) | 7 / 7 | Anonymous prospective investor. Download the prospectus, jump to inquiry on mobile, preserve input through failures, and verify the saved receipt and send-another path. |
| [Prospectus PDF](design-index.md#investor-prospectus) | PDF | Anonymous visitor downloads the exact approved bytes and filename directly or from the investor page. |
| [404](design-index.md#public-fallback) | 1 / 1 | Anonymous visitor. Unknown and withdrawn URLs both return status 404 and render the shared reference. |

The ready-to-port browser cases and fixture order are in the [released visual plan](https://github.com/fractalsynapse/teamseed/blob/c30e6c759860bc5a48fae444aeb08d3510f62d31/tests/visual/plan.ts). Run corporate and public states from the website and apply the governance fixture transitions on Teamseed. Keep the public download, contact receipt, mail delivery, and portal checks live. One disposable Compose project can include both builds with separate data and credentials. [Compose include](https://docs.docker.com/reference/compose-file/include/)

### Approved recovery references

Pin an anonymous visitor, device scale 1, one temporary failure on the required read, and successful retry on the same address. Use 1440×900 and 390×820 viewports for library and edition recovery. The XML preview uses 1440×900 and 390×844. Keep the browser’s current fragment when refreshing the same address. The current and exact edition routes share one public recovery design and have separate browser assertions. The six approved PNGs are in the website’s page catalog. [Design](design.md#website-recovery-after-the-split) · [Artwork source](website-contract-draft/public-recovery.html)

| Page state | Fixture and interaction | Wide | Compact |
| --- | --- | --- | --- |
| Library unavailable | [Governance documents](design-index.md#public-record) at `/record?type=strategy&goalSlug=pilot-self-hosted-deployments`. Retry the failed listing read without losing either filter. | [Desktop](mockups/record/library-unavailable.png) | [Mobile](mockups/record/library-unavailable-mobile.png) |
| Published record unavailable | [Current Supplier onboarding](design-index.md#public-edition) and [exact v4](design-index.md#public-version), each with `#onboarding-commitment`. Retry each address and keep its fragment. Test confirmed withdrawal separately with the public 404. | [Desktop](mockups/record/supplier-onboarding/edition-unavailable.png) | [Mobile](mockups/record/supplier-onboarding/edition-unavailable-mobile.png) |
| XML preview unavailable | [Governance documents](design-index.md#public-record) at `/record?export=preview&shelves=bylaws`. Keep Bylaws selected during the outage. Retry after TeamSeed recovers and verify the XML link is available. | [Desktop](knowledge-xml-mockups/website-unavailable-desktop.png) | [Mobile](knowledge-xml-mockups/website-unavailable-mobile.png) |

The recovery gate checks eight route-and-viewport entries, including separate current and exact reader entries. The original Markdown preview references remain in the [desktop](mockups/archive/record/export-unavailable.png) and [mobile](mockups/archive/record/export-unavailable-mobile.png) artwork.

## Exact replacement and approval

The [exact website replacement patch](website-contract-draft/extraction.patch) proposes `0.1.0-draft` for the three website contracts. It applies cleanly against the inherited lock at `b18a8eb`. SHA-256 is `756597e6de98b405e6d39d7c4aec4827c6425955af36422e876baee2520489ee`. The production contract loader validated an isolated candidate with 11 public routes, four HTTP operations, and no MCP endpoint, tools, or resources. Schema checks covered same-scope site paths, the five allowed export shelves, required contact fields, and the minimal inquiry receipt. These are draft checks. Live acceptance follows implementation. [Inherited lock](contract-lock.json) · [OpenAPI 3.1.1](https://spec.openapis.org/oas/v3.1.1.html)

The two released public reader routes render the fallback when they cannot load a result. Under the candidate contracts, the retry screen returns HTTP 503 for temporary failure and retains the current address. The existing fallback continues to return HTTP 404 for an unknown, hidden, or withdrawn record. [HTTP 503](https://www.rfc-editor.org/rfc/rfc9110.html#name-503-service-unavailable)

The maintainer approved both Phase 4 review packets, all six recovery references, both exact patches, and both exact candidate revisions on December 8, 2026. Website candidate `21616f6f42b947edee38bee7f461dd2c92b99770` on `codex/website-phase-4` changes only the three contracts. The contract loader verified 11 routes, four HTTP operations, and no MCP endpoint. Replaying the approved patch reproduced all three committed files byte for byte. Lock commit `204771d79e2a5482ecc4a3a65852a8cd383380d7` passed verification. [Effective website lock](contract-lock.json) · [Teamseed candidate and reference map](../../teamseed/docs/split-review.md#phase-4-website-handoffs)

Before replacing the historical corporate origin, review the [compatibility proposal for old member bookmarks](legacy-member-links.md) and its separate exact patch. Verify member bookmarks, invitations, and links embedded in saved export bytes separately from current public citations. The [inquiry cutover rehearsal](inquiry-cutover.md) covers scope-filtered transfer and rollback before new writes.

## Local implementation

The website Compose file starts Astro, the public HTTP gateway, a website-only PostgreSQL database, and the website mail inbox. The migration service runs the two intake migrations against the website database and checks the applied history on startup. Teamseed runs its own store, identity provider, and MCP gateway. The website runtime validates its four local HTTP bindings and sends the four governance reads to its separately configured Teamseed API origin. [Run the website](../README.md#run-locally)

Run `npm run audit -- phase-4-website` from Teamseed to bring both builds up under the shared host lock. The browser exercises the corporate page, live handoffs, the current and exact readers, inquiry replay and delivery, and retry during a Teamseed outage. The audit pins the public export cutoff for the byte comparison and uses separate Compose volumes for the site and Teamseed.

Audit `teamseed-audit-2091096` verified the public page and portal links, current and exact editions, the missing-edition 404, both original export streams, both prospectus paths, inquiry replay and delivery, and retry after Teamseed restarted. All eight recovery captures matched exactly in the shell Chromium renderer used for the approved artwork. Audit `teamseed-audit-2071095` also passed the two inquiry scenarios in both browser viewports and the concurrent intake and delivery package integration test. [Recovery capture report](../.teamseed/visual/teamseed-audit-2091096/captures/website-recovery/upstream-failure/results.json)

The website closed all public visual states across the full public-page audit `teamseed-audit-2106345` and the focused reader rerun `teamseed-audit-2143598`. The two reports establish 86 distinct released reference images. The reader rerun verified the external publication link and both withdrawn-edition captures. The mobile withdrawn-link state matched after disabling Chromium’s partial raster for that website capture. No new rendering exceptions were needed. [Public page report](../../teamseed/.teamseed/visual/teamseed-audit-2106345-2Xl3zE/report.md) · [Exact reader rerun](../../teamseed/.teamseed/visual/teamseed-audit-2143598-TDBauh/report.md)
