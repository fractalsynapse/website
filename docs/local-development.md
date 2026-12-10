# Fractal Synapse website local development

Run `npm run mockups` to open the HTML review artwork through Vite. The strict gate uses the approved PNGs and live website.

See the [website README](../README.md) for the independent and combined Compose commands, ports, and API origins. The website serves its own inquiry database and local inbox. Teamseed serves governance records and member sign-in.

## Run a single-stack audit

From this checkout, run `npm run audit` with the sibling Teamseed checkout available and dependencies and Chromium installed in both projects. The website delegates to Teamseed's host-locked runner. Set `WEBSITE_TEAMSEED_CHECKOUT` to use a different checkout. The audit creates one disposable Compose project and tears it down after the run.

The runner verifies the live website and Teamseed handoffs, public reader and export, inquiry intake and mail delivery, and recovery when Teamseed is temporarily unavailable. In the website checkout, `npm test` checks contracts, types, source size, unit tests, and the visual catalog. `npm run build` verifies the independent website build. [Service boundary tests](../../teamseed/tests/acceptance/website-split.test.mts) · [Website recovery captures](../tests/visual/website-recovery.mts)

Keep the application databases and local development artifacts separate. Follow the [inquiry cutover and rollback guide](inquiry-cutover.md) when transferring an existing installation.
