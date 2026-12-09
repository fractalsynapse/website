# Fractal Synapse website architecture

Astro renders the public website. Its server loaders use the website's corporate content and read published books from Teamseed. React islands provide the navigation, inquiry forms, and citation controls. Hono exposes the website's four [HTTP operations](openapi.yaml), and Cordis mounts the inquiry and public content plugins at startup. [Routes and page bindings](sitemap.yaml)

## Service ownership

| Surface | Implementation |
| --- | --- |
| Public pages, current and exact readers, form handoff | [Astro routes](../apps/web/src/pages/) and [shared public components](../packages/ui/src/public/) |
| Corporate content, prospectus, public governance reads and export download | [Publication package](../packages/publication/src/) |
| Inquiry intake, replay, and delivery | [Inquiry package](../packages/inquiries/) and [website database migrations](../config/postgres/website/) |
| Approved request validation and legacy browser path matching | [Contract package](../packages/contracts/src/) and [route pin](../packages/contracts/src/teamseed-route-pin.json) |
| Startup, operation dispatch, and website database pool | [Start script](../scripts/start.ts) and [runtime package](../packages/runtime/src/) |

The website keeps inquiry data and delivery state in its own database. Teamseed owns member identity, authority, governance records, publication visibility, and private knowledge packs. The public reader uses only the allowlisted anonymous inputs and the configured server-side API origin. Member links use the separately configured browser origin. The website has no MCP endpoint. [Legacy bookmarks](legacy-member-links.md) · [MCP boundary](mcp.yaml)

The [local guide](local-development.md) explains how to run each service or the combined audit. The [cutover procedure](inquiry-cutover.md) preserves receipts and handles pending delivery across migration and rollback.
