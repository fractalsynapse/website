# Preserve old Teamseed bookmarks at website cutover

The corporate origin used to serve both the Fractal Synapse website and Teamseed. A browser opening a recognized old member link now reaches the same Teamseed page on the configured portal origin. [Website extraction review](website-split-review.md) · [Teamseed service workflow](../../teamseed/docs/workflows.md#follow-a-public-record-and-return-to-the-member-portal)

## Browser compatibility proposal

| Old address on the corporate origin | Proposed behavior |
| --- | --- |
| `/work` or a matching `/work/...` page from the pinned Teamseed sitemap | Temporary HTTP 307 to the same path and query on the configured Teamseed browser origin. Match static segments and typed ID segments from the route contract. Teamseed handles sign-in and record authority. |
| `/sign-in` | Redirect to Teamseed’s `/sign-in`. Preserve the existing `provider` and `continue` inputs. Teamseed validates the provider and continuation. |
| `/sign-in/recovery` | Redirect to Teamseed’s recovery entry. Preserve `continue` and `linked`. |
| Unknown path, provider callback, old agent endpoint, or a non-browser method on an alias | Existing website 404. Start identity verification from Teamseed. Existing HTTP and MCP clients use the new Teamseed base address and re-establish scoped authorization there. |
| Current or historical public `/record/...` address | Website reader at the original public address. The website responds from the public Teamseed projection and uses its approved 404 for a withdrawn or hidden edition. |

The alias sends GET and HEAD to the configured portal origin using `Location` with no fragment, `Cache-Control: private, no-store`, and `Referrer-Policy: no-referrer`. Match path templates before writing the redirect. Preserve the case and exact IDs of a matched path, and pass the page query as data to Teamseed. Browser entry links forward only their two named fields. Browsers can retain the original fragment at the first redirect. Later sign-in continues through Teamseed’s existing continuation rules. [Temporary redirects](https://www.rfc-editor.org/rfc/rfc9110.html#name-307-temporary-redirect) · [Location and fragments](https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.2) · [Teamseed continuation rules](../../teamseed/packages/access/src/return-paths.ts)

The 39 released `/work` paths are also present in the current Teamseed contract. It adds three administration paths. At release, pin the actual Teamseed sitemap and verify that its member surface still includes the historical paths. Use that sitemap’s `/work` templates as the source of the allowlist. Generate the route table during the website build so serving a bookmark needs only the configured portal origin. [Released sitemap](https://github.com/fractalsynapse/teamseed/blob/c30e6c759860bc5a48fae444aeb08d3510f62d31/docs/sitemap.yaml) · [Astro routing](https://docs.astro.build/en/guides/routing/)

## Acceptance cases

Generate a positive GET and HEAD case from every pinned member route. Run the following browser cases against the integrated stack. Redirects have no rendered artwork. Use the existing portal and fallback references for their outcomes. [Approved website references](design-index.md#public-site-and-sign-in) · [Approved Teamseed references](../../teamseed/docs/design-index.md#page-catalog)

| Starting state | Expected result |
| --- | --- |
| Anonymous visitor with a saved private exact edition link and one supported query | Arrive at the exact Teamseed route, sign in, and resume the permitted edition and query. |
| Existing member session on the Teamseed host | Follow a saved ballot or decision with its exact ID and reach it directly. |
| Intended invitation recipient and a different member | Follow the same old invitation link. The recipient can resume the exact invitation. The other member receives Teamseed’s generic unavailable result. |
| Former representative and an authorized representative opening the same old receipt link | Teamseed checks the original voter and exact receipt access after the handoff. The website returns the same fixed redirect for both actors and receives no vote data. |
| Old sign-in and recovery bookmarks | Check the bundled and Platfolio entry choices, supported continuations, and linked account recovery. Old provider callback requests stay with the website’s generic 404. |
| Unknown route under `/work`, invalid path, or unsupported method | No redirect to the portal. Use the approved public fallback. |
| Saved knowledge pack and public citation from before migration | Compare the unchanged pack checksum and bytes, follow the old member links inside it, and independently open the exact public edition at the original public address. |

## Review boundary

The [exact website alias patch](website-contract-draft/legacy-member-links.patch) proposes `0.2.0-draft` against the proposed Phase 4 extraction. Its SHA-256 is `ffbfcfb9d91e910a831a1c7b81515d70193ca86df01b2bc75657dfd865023b8b`. It adds a browser handoff to the sitemap and records the boundary in OpenAPI and MCP. The isolated candidate preserved all 11 public routes and four HTTP operations, and the website still has no MCP endpoint. Template checks used the 39 released paths and 42 current Teamseed paths. A local Chromium fixture verified that the first cross-origin redirect kept the exact query and fragment, used only the destination’s cookie, and omitted the referring address. A HEAD request received 307 with an empty body. These checks cover the draft and browser behavior. The integrated role and authority checks follow implementation.

The maintainer approved the Phase 6 review and exact website contract revision `eabaf1ba9f728c4ca924ee76906cb68111c9f974` on December 8, 2026. Teamseed’s HTTP operations, MCP tools, and authorization contracts govern the destination. The website builds with the [pinned route table](../packages/contracts/src/teamseed-route-pin.json). The single-stack runner verified GET and HEAD for every pinned workspace template and both sign-in aliases, preserved queries, and distinct results for authorized member paths and the website fallback. [Cutover review](../../teamseed/docs/split-phase-6-review.md#contract-changes-for-review)
