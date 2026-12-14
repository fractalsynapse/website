# Fractal Synapse website service design

The public website helps people understand Fractal Synapse, reach its projects, read its published governance, and contact the company. The member portal, private records, investor admission, and agent workflows belong to [Teamseed](https://github.com/fractalsynapse/teamseed/blob/41df3ba38bfd995b1bf66d6c088cda54e7c5fc32/docs/workflows.md). Use the [design index](design-index.md) to find the routes, operations, and acceptance states for each journey.

## Discover Fractal Synapse and enter the cooperative portal

A visitor starts at Home or a shared company page. **What we do** gives them a direct link to the live project where available and a separate source link. **Purpose** explains the public benefit objectives and links to their published books when available. **Cooperative** tells the company story and links to **Membership**, which explains the stakeholder capacities and how to participate. **Get involved** points to software first and gives visitors a direct contact path.

An existing member selects **Sign in**. A Platfolio customer or supplier can start with the Platfolio option where offered. **Check membership** starts the exact Teamseed Membership continuation. Teamseed reuses an existing session or completes verification before opening the requested page. The website remains public regardless of the visitor's Teamseed session.

**Done when** a visitor reaches the project, published objective, participation path, or authorized Teamseed page they came for. When an optional governance read is unavailable, keep the corporate content and the general Governance documents entry available.

## Open a member bookmark from before the split

A member opens a saved browser link on the former combined origin. The website matches the path against the pinned Teamseed sitemap and redirects recognized member and sign-in URLs to the configured portal. Preserve the exact resource ID and applicable query. Teamseed verifies the member and checks permission at the destination. Unknown or invalid paths return the corporate 404.

**Done when** the same authorized record opens after sign-in, or the member reaches the appropriate Teamseed access or recovery state. [Redirect rules and acceptance cases](legacy-member-links.md)

## Read and cite public governance documents

A visitor opens **Governance documents** or lands on a shared citation. Filter the five library shelves by the available type, objective, or goal. Books display saved titles and edition numbers. Follow links to public parent and supporting books or open an exact historical edition from **Other editions**. **Copy citation** gives the reader the stable edition address, and section anchors stay addressable.

A hidden or withdrawn record uses the same 404 as an unknown page. A temporary failure on a required read shows a retry at the requested address and preserves the library filters or edition and section. The retry reads Teamseed again.

**Done when** the visitor can reopen the permitted exact edition from its citation or receives a clear recovery path.

## Export public governance knowledge

### Public knowledge XML

A visitor opens **Export knowledge** from Governance documents and selects public shelves. Check the scope, cutoff, and summary totals from Teamseed. **Copy XML link** copies an address on the website that an agent can fetch repeatedly. The website relays the current public bytes and snapshot metadata from Teamseed. Download from the same preview or open an explicitly published cooperative template. If a record is withdrawn, the next fetch leaves it out and an exact file that would expose the record becomes unavailable. Keep shelf choices after a temporary upstream failure and offer a retry.

[Approved website contract patch](knowledge-xml-contract.patch) · [Desktop and mobile references](design-index.md#knowledge-xml-acceptance)

## Contact Fractal Synapse or start an investor conversation

A visitor opens **Get involved** and starts the form with the chosen topic. A visitor arriving from Teamseed recovery goes directly to the account-access form. A prospective investor starts at **Investing in Fractal Synapse**, can download the mini prospectus before sharing information, and can submit a name and reply email with an optional message. On compact screens, **Jump to inquiry** goes directly to the investor form.

Both forms show field errors in place and preserve entries when a request fails. Retry the same submission with the same key after an uncertain response. The website saves the intake and delivery intent together and shows the saved reference. Staff delivery retries independently. A visitor can send a new message after receiving confirmation. Subsequent investor invitations and admission use the Teamseed workflow.

**Done when** the visitor receives a durable reference and the configured inbox receives one delivery for the submission. [Website inquiry operations](openapi.yaml#L45) · [Data transfer and rollback](inquiry-cutover.md)
