# DEV maintainability review
Baseline: 11ab7bcd6025f33b128c38beb216570aeb789122

## Implemented
- Shared quality gate and static packaging scripts for DEV, preview and PROD workflows; deployment permissions and approval jobs retained.
- Scoring tie ranking uses a single pass after sorting rather than repeated scans. Existing scoring rules unchanged.

## Review backlog
- Split app.js into domain/storage/UI modules after pending feature PRs land; preserve legacy backups.
- Split calendar rendering and API client; validate HTTP status and isolate writes in tests.
- Format reviews and scoreboard scripts, centralize endpoint and matchup configuration after PR 30.
- Extract homepage music and common navigation after PRs 29 and 31; avoid conflicting edits.
- Consolidate test fixtures and page inventory; verify current production host differs from monitor host before changing either.
- Verify static artifact includes intended calendar and PDF, excludes backend and tests. Verify whether public source PDF is appropriate.

## Validation
Existing regression suite and release validator run through shared gate. No live deployment or test execution claimed. Review all three workflow diffs before merge.
