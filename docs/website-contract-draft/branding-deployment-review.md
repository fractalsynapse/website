# Website-owned Teamseed deployment draft

The Fractal Synapse website repository will own the configuration that turns a generic Teamseed installation into Fractal Synapse's member portal. See the [Teamseed design, mockups, and exact contract patch](../../../teamseed/docs/branding-split-review.md). This is a review draft.

## Deployment ownership

- Add `deployment/fractal-synapse/` for the company branding assets, demo fixtures, realm imports, and legacy data transfer. The existing corporate wordmark stays canonical here.
- Keep the website-root `compose.fractal-synapse.yaml` as the combined deployment entry. It will include the pinned generic Teamseed Compose file and the company override owned here. Preserve the existing services and volumes for the local demo. Keep an explicit deployment directory for any asset path resolved from the Teamseed include.
- Website containers continue to read only published governance through Teamseed's anonymous HTTP API. The operator runs fixture seeding and retained-installation data transfer as separate one-shot deployment steps. The public website process receives no Teamseed database or identity administration credentials.
- The deployment sets the website as the external reader, and configures the home, account-access contact, and investor information paths. The deployment supplies initial PNGs, the current sign-in heading, provider labels, and guidance through its guarded seed. The generic Teamseed sign-in layout matches the released Fractal Synapse reference. Authorized Teamseed administrators can replace them in Organization settings. Restarts never overwrite their edits. The deployment continues to provision the verified Platfolio broker and owns its credentials. It remains possible to run Teamseed alone with its default product identity.

## Contracts and acceptance

The website's 11 public routes, four HTTP operations, and redirect rules retain their behavior. Teamseed continues to own authorized continuations, member sessions, and publishing. The website does not need a new page, API operation, or MCP binding for Teamseed branding. After the Teamseed revision is approved, prepare a separate exact patch for the website's pinned upstream contract references.

Verify the existing public and member deep links, both providers, the website inquiry handoffs, and the byte-identical public export. Prove the upgrade with a retained backup before switching the local demo. Keep the previous deployment configuration and record version available for rollback. Review the affected portal artwork against the released Fractal Synapse references in the [website design index](../design-index.md) and the [Teamseed design index](../../../teamseed/docs/design-index.md).
