# Fractal Synapse website design index

Use this index with the [website workflows](workflows.md), [design guide](design.md), and [locked sitemap](sitemap.yaml). It covers the corporate website, anonymous governance reads, inquiry intake, and handoffs to Teamseed.
The [contract lock](contract-lock.json) records the approved [post-split contract patch](website-contract-draft/post-split-cleanup.patch).

## Workflow map

| Workflow | Website pages | Completion and ownership |
| --- | --- | --- |
| [Discover Fractal Synapse](workflows.md#discover-fractal-synapse-and-enter-the-cooperative-portal) | [Home](#home), [What we do](#what-we-do), [Purpose](#purpose), [Cooperative](#cooperative), [Membership](#membership) | Reach a project, published objective, or the appropriate participation path. Teamseed handles sign-in. |
| [Open a legacy bookmark](workflows.md#open-a-member-bookmark-from-before-the-split) | [Portal handoffs](#member-portal-handoffs), [404](#public-fallback) | The matching redirect lets Teamseed reopen the authorized record. |
| [Read and cite public governance](workflows.md#read-and-cite-public-governance-documents) | [Library](#public-record), [Current reader](#public-edition), [Exact edition](#public-version), [404](#public-fallback) | Teamseed supplies the published records. The website preserves their citations and section addresses. |
| [Export public knowledge](workflows.md#export-public-governance-knowledge) | [Library and export](#public-record) | Teamseed supplies the manifest and stream. The website relays the download for the selected shelves. |
| [Contact or invest](workflows.md#contact-fractal-synapse-or-start-an-investor-conversation) | [Get involved](#get-involved), [Investor information](#investor-inquiries), [Prospectus](#investor-prospectus) | The website saves inquiry receipts and tracks delivery. Teamseed handles later investor admission. |

## Page catalog

### Public site and sign-in

Each visual state uses an anonymous visitor unless the interaction explicitly hands off to Teamseed. The exact viewport dimensions come from the approved PNGs. The integrated audit also covers both form viewports, saved receipts, the public export stream, and the eight required-read recovery captures. [Audit commands](local-development.md#run-a-single-stack-audit)

#### home

**Fractal Synapse** · `/` · Anonymous visitor

Open the featured project and an available objective. Verify the public home with and without a Teamseed session.

[Website HTTP](openapi.yaml) · `getPublicSite`.

[Teamseed HTTP](https://github.com/fractalsynapse/teamseed/blob/41df3ba38bfd995b1bf66d6c088cda54e7c5fc32/docs/openapi.yaml) · `listPublicRecords`.

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/index.png) | [Mobile](mockups/mobile.png) |
| Governance diagram with Goals | [Desktop](mockups/home-governance.png) | [Mobile](mockups/home-governance-mobile.png) |

#### what-we-do

**What we do** · `/what-we-do` · Anonymous visitor

Open the live project, source, and Platfolio sign-in links.

[Website HTTP](openapi.yaml) · `getPublicSite`.

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/what-we-do/index.png) | [Mobile](mockups/what-we-do/mobile.png) |

#### purpose

**Purpose** · `/purpose` · Anonymous visitor

Follow an available objective to its published book. When the public read is unavailable, retain the corporate objective summaries.

[Teamseed HTTP](https://github.com/fractalsynapse/teamseed/blob/41df3ba38bfd995b1bf66d6c088cda54e7c5fc32/docs/openapi.yaml) · `listPublicRecords`.

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/purpose/index.png) | [Mobile](mockups/purpose/mobile.png) |

#### cooperative

**Cooperative** · `/cooperative` · Anonymous visitor

Read the timeline and decision diagrams, then follow Explore membership.

[Website HTTP](openapi.yaml) · `getPublicSite`.

[Teamseed HTTP](https://github.com/fractalsynapse/teamseed/blob/41df3ba38bfd995b1bf66d6c088cda54e7c5fc32/docs/openapi.yaml) · `listPublicRecords`.

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/cooperative/index.png) | [Mobile](mockups/cooperative/mobile.png) |

#### membership

**Membership** · `/cooperative/membership` · Anonymous visitor

Follow Get involved and the investor page. Sign-in and membership data remain in Teamseed.

[Website HTTP](openapi.yaml) · `getPublicSite`.

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/cooperative/membership/index.png) | [Mobile](mockups/cooperative/membership/mobile.png) |

#### public-record

**Governance documents** · `/record` · Anonymous visitor

Filter by book relationship. Preserve shelf selections through preview and retry, and verify the streamed download against the Teamseed response.

[Website HTTP](openapi.yaml) · `downloadPublicKnowledgeExport`.

[Teamseed HTTP](https://github.com/fractalsynapse/teamseed/blob/41df3ba38bfd995b1bf66d6c088cda54e7c5fc32/docs/openapi.yaml) · `listPublicRecords`, `previewPublicKnowledgeExport`, `downloadPublicKnowledgeExport`.

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/record/index.png) | [Mobile](mockups/record/mobile.png) |
| Choose shelves for export | [Desktop](mockups/record/export-knowledge-pack.png) | [Mobile](mockups/record/export-knowledge-pack-mobile.png) |
| Filtered strategies | [Desktop](mockups/record/filtered-strategies.png) | [Mobile](mockups/record/filtered-strategies-mobile.png) |
| Public export after withdrawal | [Desktop](mockups/record/public-export-after-withdrawal.png) | [Mobile](mockups/record/public-export-after-withdrawal-mobile.png) |
| Public export before v4 | [Desktop](mockups/record/public-export-before-v4.png) | [Mobile](mockups/record/public-export-before-v4-mobile.png) |
| Temporary library failure · filtered strategies | [Desktop](mockups/record/library-unavailable.png) | [Mobile](mockups/record/library-unavailable-mobile.png) |
| Temporary preview failure · Goals and Strategies selected | [Desktop](mockups/record/export-unavailable.png) | [Mobile](mockups/record/export-unavailable-mobile.png) |

**Public knowledge XML**

| State and interaction | Desktop | Mobile |
| --- | --- | --- |
| Open Export knowledge with all five published shelves selected. | [Desktop](knowledge-xml-mockups/website-shelves-desktop.png) | [Mobile](knowledge-xml-mockups/website-shelves-mobile.png) |
| Select only Bylaws and verify the stable XML link, exact snapshot ID, and cutoff. | [Desktop](knowledge-xml-mockups/website-preview-desktop.png) | [Mobile](knowledge-xml-mockups/website-preview-mobile.png) |
| Copy the public XML link and verify feedback. | [Desktop](knowledge-xml-mockups/website-copied-desktop.png) | [Mobile](knowledge-xml-mockups/website-copied-mobile.png) |
| Withdraw the only Bylaws edition, verify the stable link is unchanged, and open the empty scope. | [Desktop](knowledge-xml-mockups/website-withdrawal-desktop.png) | [Mobile](knowledge-xml-mockups/website-withdrawal-mobile.png) |
| Browse the explicitly published cooperative template. | [Desktop](knowledge-xml-mockups/website-templates-desktop.png) | [Mobile](knowledge-xml-mockups/website-templates-mobile.png) |
| Open the published preview, verify the exact snapshot ID and cutoff, and copy the stable public link. | [Desktop](knowledge-xml-mockups/website-template-desktop.png) | [Mobile](knowledge-xml-mockups/website-template-mobile.png) |
| Open a withdrawn template address and verify the public unavailable state. | [Desktop](knowledge-xml-mockups/website-template-withdrawn-desktop.png) | [Mobile](knowledge-xml-mockups/website-template-withdrawn-mobile.png) |
| Interrupt the upstream before the preview response and retry with the retained Bylaws selection. | [Desktop](knowledge-xml-mockups/website-unavailable-desktop.png) | [Mobile](knowledge-xml-mockups/website-unavailable-mobile.png) |

#### public-edition

**Published record** · `/record/{slug}` · Anonymous visitor

Open the current public book or decision, copy its citation, and follow the related records and available exact editions.

[Teamseed HTTP](https://github.com/fractalsynapse/teamseed/blob/41df3ba38bfd995b1bf66d6c088cda54e7c5fc32/docs/openapi.yaml) · `getPublicRecord`.

Fixture `/record/accessible-ai`

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/record/accessible-ai/index.png) | — |

Fixture `/record/bylaws`

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/record/bylaws/index.png) | [Mobile](mockups/record/bylaws/mobile.png) |

Fixture `/record/environment-and-communities`

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/record/environment-and-communities/index.png) | — |

Fixture `/record/guided-self-hosted-deployment`

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/record/guided-self-hosted-deployment/index.png) | [Mobile](mockups/record/guided-self-hosted-deployment/mobile.png) |

Fixture `/record/individual-ownership`

| State | Desktop | Mobile |
| --- | --- | --- |
| Published | [Desktop](mockups/record/individual-ownership/published.png) | [Mobile](mockups/record/individual-ownership/published-mobile.png) |

Fixture `/record/pilot-self-hosted-deployments`

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/record/pilot-self-hosted-deployments/index.png) | [Mobile](mockups/record/pilot-self-hosted-deployments/mobile.png) |

Fixture `/record/purpose`

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/record/purpose/index.png) | [Mobile](mockups/record/purpose/mobile.png) |

Fixture `/record/supplier-onboarding`

| State | Desktop | Mobile |
| --- | --- | --- |
| Before v4 publication | [Desktop](mockups/record/supplier-onboarding/before-v4-publication.png) | [Mobile](mockups/record/supplier-onboarding/before-v4-publication-mobile.png) |
| Current edition v4 | [Desktop](mockups/record/supplier-onboarding/current-edition-v4.png) | [Mobile](mockups/record/supplier-onboarding/current-edition-v4-mobile.png) |
| Temporary failure · current address with section anchor | [Desktop](mockups/record/supplier-onboarding/edition-unavailable.png) | [Mobile](mockups/record/supplier-onboarding/edition-unavailable-mobile.png) |

Fixture `/record/supplier-onboarding-v4-decision`

| State | Desktop | Mobile |
| --- | --- | --- |
| Decision after withdrawal | [Desktop](mockups/record/supplier-onboarding-v4-decision/decision-after-withdrawal.png) | [Mobile](mockups/record/supplier-onboarding-v4-decision/decision-after-withdrawal-mobile.png) |
| Published decision | [Desktop](mockups/record/supplier-onboarding-v4-decision/published-decision.png) | [Mobile](mockups/record/supplier-onboarding-v4-decision/published-decision-mobile.png) |

#### public-version

**Published edition** · `/record/{slug}/versions/{versionId}` · Anonymous visitor

Open the requested historical edition or receive the appropriate 404 or retry. Retain the section anchor.

[Teamseed HTTP](https://github.com/fractalsynapse/teamseed/blob/41df3ba38bfd995b1bf66d6c088cda54e7c5fc32/docs/openapi.yaml) · `getPublicRecord`.

Fixture `/record/individual-ownership/versions/ver_individual_ownership_1`

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/record/individual-ownership/versions/ver_individual_ownership_1/index.png) | [Mobile](mockups/record/individual-ownership/versions/ver_individual_ownership_1/mobile.png) |

Fixture `/record/supplier-onboarding/versions/ver_supplier_onboarding_3`

| State | Desktop | Mobile |
| --- | --- | --- |
| Earlier edition v3 | [Desktop](mockups/record/supplier-onboarding/versions/ver_supplier_onboarding_3/earlier-edition-v3.png) | [Mobile](mockups/record/supplier-onboarding/versions/ver_supplier_onboarding_3/earlier-edition-v3-mobile.png) |
| Earlier link after withdrawal | [Desktop](mockups/record/supplier-onboarding/versions/ver_supplier_onboarding_3/earlier-link-after-withdrawal.png) | [Mobile](mockups/record/supplier-onboarding/versions/ver_supplier_onboarding_3/earlier-link-after-withdrawal-mobile.png) |

Fixture `/record/supplier-onboarding/versions/ver_supplier_onboarding_4`

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/record/supplier-onboarding/versions/ver_supplier_onboarding_4/index.png) | [Mobile](mockups/record/supplier-onboarding/versions/ver_supplier_onboarding_4/mobile.png) |
| Withdrawn link | [Desktop](mockups/404/index.png) | [Mobile](mockups/404/mobile.png) |
| Temporary failure · exact address with section anchor | [Desktop](mockups/record/supplier-onboarding/edition-unavailable.png) | [Mobile](mockups/record/supplier-onboarding/edition-unavailable-mobile.png) |

#### get-involved

**Get involved** · `/get-involved` · Anonymous visitor

Check topic preselection, validation, retry, and the saved receipt. Follow Check membership to the Teamseed continuation.

[Website HTTP](openapi.yaml) · `submitPublicInquiry`.

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/get-involved/index.png) | [Mobile](mockups/get-involved/mobile.png) |
| Account access inquiry | [Desktop](mockups/get-involved/account-access-inquiry.png) | [Mobile](mockups/get-involved/account-access-inquiry-mobile.png) |
| Message check email | [Desktop](mockups/get-involved/message-check-email.png) | [Mobile](mockups/get-involved/message-check-email-mobile.png) |
| Message needed | [Desktop](mockups/get-involved/message-needed.png) | [Mobile](mockups/get-involved/message-needed-mobile.png) |
| Message rate limited | [Desktop](mockups/get-involved/message-rate-limited.png) | [Mobile](mockups/get-involved/message-rate-limited-mobile.png) |
| Message received | [Desktop](mockups/get-involved/message-received.png) | [Mobile](mockups/get-involved/message-received-mobile.png) |
| Message retry | [Desktop](mockups/get-involved/message-retry.png) | [Mobile](mockups/get-involved/message-retry-mobile.png) |
| Message sending | [Desktop](mockups/get-involved/message-sending.png) | [Mobile](mockups/get-involved/message-sending-mobile.png) |
| Project inquiry | [Desktop](mockups/get-involved/project-inquiry.png) | [Mobile](mockups/get-involved/project-inquiry-mobile.png) |
| Supplier inquiry | [Desktop](mockups/get-involved/supplier-inquiry.png) | [Mobile](mockups/get-involved/supplier-inquiry-mobile.png) |

#### investor-inquiries

**Investing in Fractal Synapse** · `/cooperative/membership/investors` · Anonymous visitor

Download the prospectus first. Check Jump to inquiry on compact screens, then verify the form states and saved receipt.

[Website HTTP](openapi.yaml) · `submitPublicInquiry`, `downloadInvestorProspectus`.

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/cooperative/membership/investors/index.png) | [Mobile](mockups/cooperative/membership/investors/mobile.png) |
| Inquiry check email | [Desktop](mockups/cooperative/membership/investors/inquiry-check-email.png) | [Mobile](mockups/cooperative/membership/investors/inquiry-check-email-mobile.png) |
| Inquiry rate limited | [Desktop](mockups/cooperative/membership/investors/inquiry-rate-limited.png) | [Mobile](mockups/cooperative/membership/investors/inquiry-rate-limited-mobile.png) |
| Inquiry ready | [Desktop](mockups/cooperative/membership/investors/inquiry-ready.png) | [Mobile](mockups/cooperative/membership/investors/inquiry-ready-mobile.png) |
| Inquiry received | [Desktop](mockups/cooperative/membership/investors/inquiry-received.png) | [Mobile](mockups/cooperative/membership/investors/inquiry-received-mobile.png) |
| Inquiry retry | [Desktop](mockups/cooperative/membership/investors/inquiry-retry.png) | [Mobile](mockups/cooperative/membership/investors/inquiry-retry-mobile.png) |
| Inquiry sending | [Desktop](mockups/cooperative/membership/investors/inquiry-sending.png) | [Mobile](mockups/cooperative/membership/investors/inquiry-sending-mobile.png) |

#### investor-prospectus

**Download mini prospectus** · `/cooperative/membership/investors/mini-prospectus.pdf` · Anonymous visitor

Direct download available to an anonymous visitor. See the [approved PDF](mockups/cooperative/membership/investors/mini-prospectus.pdf) and the entry button on the investor page.

[Website HTTP](openapi.yaml) · `downloadInvestorProspectus`.

#### public-fallback

**Page not found** · `404 fallback` · Anonymous visitor

Use the same reference for an unknown URL and a withdrawn or hidden edition. Exercise both addresses independently.

[Teamseed HTTP](https://github.com/fractalsynapse/teamseed/blob/41df3ba38bfd995b1bf66d6c088cda54e7c5fc32/docs/openapi.yaml) · `getPublicRecord`.

| State | Desktop | Mobile |
| --- | --- | --- |
| Default | [Desktop](mockups/404/index.png) | [Mobile](mockups/404/mobile.png) |

## Member portal handoffs

The website forwards supported browser bookmarks using redirects. The [pinned path table](../packages/contracts/src/teamseed-route-pin.json) defines the recognized workspace paths. The sign-in and recovery aliases forward their named query inputs. The destination owns authentication and permissions. Verify the redirect, a signed-out continuation, the authorized destination, and the unrelated user's outcome. [Bookmark acceptance cases](legacy-member-links.md#acceptance-cases)

[Teamseed design index](https://github.com/fractalsynapse/teamseed/blob/41df3ba38bfd995b1bf66d6c088cda54e7c5fc32/docs/design-index.md) · [Website MCP boundary](mcp.yaml)

## Shared design assets

[Palette](color-palette.png) · [Artwork catalog](mockups/README.md) · [Investor copy](mockups/cooperative/membership/investors/copy.md) · [Split release evidence](website-split-review.md#local-implementation)

## Knowledge XML acceptance

The approved public reader references are indexed under [Governance documents](#public-record). The XML flow uses the [workflow](workflows.md#public-knowledge-xml) and [exact contract patch](knowledge-xml-contract.patch).

Use Chromium with partial raster disabled, light mode, device scale 1, English (US), and America/New_York. Desktop uses 1440 × 900. Mobile uses 390 × 844. Capture the full page after the specified interaction. Pin the fixture clock to December 13, 2026 at 10:30 a.m. ET, then advance to the shown December 14 cutoff for changed-head states. The preview shows scope, cutoff, and aggregate totals. Verify the complete record graph through the XML link. Use decoded clipboard text and exact wire bytes as interaction evidence.

Use the Fractal Synapse public profile with a reachable Teamseed upstream, one current Bylaws shelf edition, and a published Template Revision 2. Unavailable uses an upstream failure before response headers.
