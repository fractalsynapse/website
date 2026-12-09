# Fractal Synapse website design

The website introduces Fractal Synapse as a cooperative and Public Benefit Corporation, makes its work easy to find, and gives published governance documents a durable public address. Visitors should be able to understand the company and act without signing in. Member work begins on the configured Teamseed portal. Use the [workflows](workflows.md) for journey intent and the [design index](design-index.md) for the approved wide and compact references.

## Visual language

Use the geometric [Fractal Synapse wordmark](mockups/assets/fractalsynapse-wordmark.png) in a light masthead. Space Grotesk gives headings and diagram labels their character. Geist handles body copy, reading, navigation, forms, and metadata. Use regular weight for long-form reading and medium or semibold for controls. Size the home headline fluidly and let it wrap on compact screens.

The public palette uses a warm paper canvas, off-white reading and form surfaces, dark green text, and pine actions. Light green and deep pine sections distinguish the governance diagrams and major editorial sections. Use dividers and spacing to group information. Reserve borders for controls, cards with a distinct action, and panels that need a visible boundary. Keep the Cooperative milestones on the editorial page without a surrounding card.

| Color role | Light token |
| --- | --- |
| Canvas and reading surface | `#F7F5EE` and `#FFFEFA` |
| Text and secondary text | `#182A23` and `#4F6258` |
| Divider and control border | `#D7DDD4` and `#758278` |
| Primary action and hover | `#245843` and `#1D4937` |
| Selected surface and keyboard focus | `#E3F0E5` and `#2959A3` |
| Error text and background | `#8F2B37` and `#FBE8E9` |

Use the [palette](color-palette.png) and [implemented shared tokens](../packages/ui/src/tokens.css) for additional roles. Make state legible in words. Keep visible keyboard focus, labeled controls, and comfortable touch targets. In compact layouts, stack diagrams, page content, and forms in reading order and preserve direct links and recovery actions.

## Page patterns

| Pattern | Application |
| --- | --- |
| Public shell | Reuse the wordmark, navigation, Sign in, and footer. What we do leads to projects, Purpose to public benefit objectives, Cooperative to the organization and membership, and Governance documents to the library. |
| Editorial landing | Keep Get involved prominent on Home. Feature Platfolio and the objectives near the top. Give the stakeholder and governance diagrams room to explain how Objectives, Goals, Strategies, and Measures relate. |
| Project and participation cards | Use a prominent button for a live project site and a text link for its source. Put software participation first on Get involved. |
| Governance library | Treat each document as a book. Show the saved title, public edition, and relevant parent link on the card. Keep success criteria in the goal book. Give Export knowledge visible placement and preserve library filters independently of the export selection. |
| Published book | Keep the title, edition, publication date, exact citation, section navigation, and independently public related records close to the text. Reuse the reader for the current and historical editions. |
| Inquiry | Use the same field, validation, sending, retry, and confirmation patterns for both forms. Keep the prospectus visible before the investor form. The confirmation includes the saved reference and an action to start another message. |
| Unavailable page | Use the public 404 for an unknown, hidden, or withdrawn address. A temporary required-read failure uses the standard shell and a retry action at the same address. Keep the selected filters, section anchor, or export shelves. |

## Acceptance

Review each indexed reference with its approved viewport and state. For governance fixtures, bind the page to the published edition or exact withdrawal state. For forms, verify the interaction and the receipt as well as the image. Check Teamseed handoffs at the destination with the appropriate role. Keep public approval references and runtime assets in the website, and link to Teamseed for the member and provider visuals. [Design index](design-index.md) · [Local audit](local-development.md#run-a-single-stack-audit)
