# Non-developer pull request review guide

Owner: Reginald L. Moore Jr.  
Version: 1.0 | Created: 2026-12-28

## In simple terms
A pull request is a proposed change to your website. Your job is to check that it solves the right problem, works, protects family information and can be undone. You do not need to write code to ask for evidence.

## The 15-minute review
1. **Purpose (2 minutes):** Open Conversation. Read the title, requirements and description. Ask what changed, why, and what did not change. Demand a checklist matching each requested feature.
2. **Scope (3 minutes):** Open Files changed. Green means added, red removed. Review file names before reading lines. Look for unexpected deletion, duplicated configuration, credentials, personal data, and production workflow changes. Large files need an explanation, not automatic rejection.
3. **Evidence (4 minutes):** Open Checks. Confirm tests ran against the exact latest commit, not an earlier version. A green check can mean only a limited test passed. Ask for named tests, counts, failures, skipped tests, and reports. Verify negative cases and regression.
4. **Live UAT (4 minutes):** Open the DEV site in a private browser tab. Confirm build commit, test the changed features, navigate back, check mobile layout. Never enter real secrets into a public page or test destructive actions on production.
5. **Decision (2 minutes):** Use Review changes > Approve only when evidence meets requirements; Request changes for missing evidence or defects; Comment for questions. Approval is not the same as merging.

## Release gates
- Feature PR targets dev; production PR targets main from reviewed dev only.
- No unresolved conflicts, failed required checks, unexpected data loss, exposed credentials or unapproved production changes.
- Verify legacy backup restoration, isolated test writes, correct deployment host, artifact inventory and rollback commit.
- Retain permanent dev branch. Do not select Delete branch after a dev-to-main merge.
- Do not approve your own change as independent review; ask another reviewer where practical.

## Practice case: PR #33
[Open merged PR #33](https://github.com/ReggieMooreJr/ChristmasPickem/pull/33). At review time no open PR existed. PR #33 was merged into main, so this is a retrospective exercise, not a pending approval.

Changed file inventory returned by GitHub:
- health-check.html (+1/-0)
- index.html (+8/-3)
- js/reviews.js (+1/-1)
- monitoring/production_health.py (+13/-1)
- pickem.html (+1/-1)
- tests/test_background_music.py (+13/-0)
- tests/test_health_request.py (+12/-0)
- tests/test_review_confirmation.py (+9/-0)

Ask for evidence:
| Requirement | What you should see |
|---|---|
| Pick’em modularization | Create/edit/export/restore a synthetic legacy backup; same scores and ties |
| Calendar API | Mocked successful and failed requests; no real writes |
| Review and scoreboard | Correct environment endpoint, confirmation, mock responses, no public token |
| Music and navigation | Mobile navigation, playback after interaction if blocked, pause persists |
| Health checks | Current pages only; no retired Secret Santa visit |
| Packaging | Calendar file included; backend/tests excluded; PDF excluded unless authorized |
| Deployment | Actual host and commit match monitoring; DEV evidence before production |

The PR targeting main is a governance concern: verify whether the changes were first reviewed and tested in dev. A merged PR does not establish that these acceptance criteria passed. Do not infer test results from the file list.

## Copyable review comment
> Please provide a requirement-to-test matrix, latest commit SHA, regression results, DEV UAT evidence, artifact inventory and rollback plan. Confirm no secrets or real family records are exposed. Explain any direct-to-main change. I will approve only after these are verified.

## Review scorecard (training only)
Score each category 0 (missing), 1 (partial), 2 (verified): requirements, scope, tests, UAT, privacy, release/rollback. Target 12/12; any failed mandatory gate blocks approval regardless of score. Record evidence links and reviewer name.

## Practice routine
Review one PR independently, write three questions before reading AI feedback, compare your findings with the automated review, and record one lesson in the next PR. Never approve solely because AI recommends it.

## Quick checklist
- [ ] Correct target branch and scope
- [ ] Every requested change accounted for
- [ ] Latest commit checks passed with evidence
- [ ] DEV UAT and mobile verification
- [ ] Privacy and isolated data writes
- [ ] Correct deployment host and artifact
- [ ] Rollback and branch retention
- [ ] Decision and rationale recorded
