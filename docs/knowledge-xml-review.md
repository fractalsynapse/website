# Public knowledge XML review

Status · The public XML proxy and the 16 website visual references passed the strict single-stack audit.

The website keeps its own public navigation, shelf selection, and unavailable state. Teamseed supplies the public XML projections, template publication state, and snapshot metadata. The preview shows scope, snapshot time, and aggregate counts alongside **Copy XML link**. The website provides a canonical URL on its own origin. It proxies only documented public HTTP operations to the configured Teamseed origin, with the pinned XML schema digest. It relays the exact response body and validators. The existing Markdown endpoint stays available to callers.

The [website lock](contract-lock.json) records the approved revision `64617ca5d614d49bd633668d543bac167e159ff1`. The [approved patch](knowledge-xml-contract.patch) pins Teamseed contract revision `08f735435f15983c9e6ec7e1d821f2ee4dd8e6bc`.

This website release pairs with [Teamseed `6151a7c`](https://github.com/fractalsynapse/teamseed/commit/6151a7c025a5562d3b241d7ecd001714bccd0455). The checked-in route table comes from that executable revision. The approved contract digests are unchanged. The paired audit matched all 16 website references and verified GET and HEAD for all 48 pinned workspace paths and both sign-in aliases.

[Workflow](workflows.md#public-knowledge-xml) · [Desktop and mobile PNGs](design-index.md#knowledge-xml-acceptance) · [Teamseed review](../../teamseed/docs/knowledge-xml-review.md)
