# Fractal Synapse website UI architecture

Use the [design index](design-index.md#page-catalog) to find the route and approved state before changing a page. Public Astro pages share [PublicLayout](../packages/ui/src/public/PublicLayout.astro), the [site token stylesheet](../packages/ui/src/tokens.css), and the [editorial stylesheet](../packages/ui/src/public/editorial.css). Use the existing public layout for local fallback and retry states.

| Pattern | Reuse |
| --- | --- |
| Public navigation and mobile menu | [PrimaryNavigation](../packages/ui/src/public/PrimaryNavigation.tsx) |
| Project and objective cards | [ProjectCard](../packages/ui/src/public/ProjectCard.astro) and [BenefitCards](../packages/ui/src/public/BenefitCards.astro) |
| Current and exact public books | [PublicBookView](../packages/ui/src/public/PublicBookView.astro) with the shared heading and content components |
| Library shelf and export panel | [PublicBookShelf](../packages/ui/src/public/PublicBookShelf.astro) and [PublicExport](../packages/ui/src/public/PublicExport.astro) |
| Required-read retry | [PublicRecovery](../packages/ui/src/public/PublicRecovery.astro) |
| Contact and investor forms | [InquiryForm](../packages/ui/src/public/InquiryForm.tsx) |

Keep member sign-in and account behavior in Teamseed. Website forms own their submission proof, visible retry, and saved receipt. Keep approved investor copy and PDF assets with the website. [Design guide](design.md) · [Service workflows](workflows.md)
