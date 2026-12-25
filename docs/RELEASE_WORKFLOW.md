# Release flow: DEV (+1), PROD (0), UAT (-1 or 0)

| Branch | Relative release | Purpose |
|---|---|---|
| dev | N+1 | All new changes and QA regression; DEV deployment |
| main | N | Current approved production; GitHub Pages and Surge |
| uat | N-1 or N | Stable baseline for comparison, rollback verification and major-release acceptance |

1. All new work starts on dev (or in a feature branch targeting dev). Run the automated tests and DEV smoke test. Never test using real family data.
2. Open a pull request from dev to main. Review only intended changes, reconcile divergence and deployment-workflow conflicts, and require successful checks and an explicit human merge approval. Opening a PR must not deploy PROD.
3. After approval and merge, tag the exact main release (for example v2026.1.0) and verify production. Leave uat at the previous stable version for routine updates. After a major release or explicit baseline sign-off, promote the tagged main release to uat through a separately reviewed promotion. Do not force-push a shared branch or accidentally promote unfinished dev work into uat.
4. Bring main's approved changes back into dev before starting the next release. Keep the main release tag immutable; use the previous release tag as a rollback reference. Deploy only from the intended branch.

Relative positions refer to approved release versions, not commit counts. A major release may update UAT to N; subsequent routine releases may leave it at a prior stable baseline. Never merge a stale UAT branch into production just to promote a version. If UAT lags more than one release, explicitly select the approved preceding baseline and reconcile its branch before promotion.

The current branches already diverge; review workflow additions/deletions separately before merging dev into main. This document specifies the desired process; it does not establish branch protection, version tags, or new deployment automation by itself.
