# Moore-Ross Family Christmas

**Owner:** Reginald L. Moore Jr. | Updated: 2026-12-27

A family holiday website and engineering portfolio spanning frontend development, data engineering, cloud, AI, quality, reliability and controlled delivery.

## Current repository status

The site includes home/slideshow, Pick’em, rules, calendar, Santa letters and deals. Shared CSS and JavaScript preserve the holiday theme. The homepage includes synthesized public-domain Jingle Bells playback/download and authenticated GitHub Actions health-check launch links. Pick entries remain browser-local; calendar code references Supabase events and local fallback; the Python Flask review backend reads Google Sheets and stores AI reports. These are separate data paths, not a verified synchronized database.

Render configuration targets dev with a persistent review disk; Surge preview and production workflows exist. Node.js 24 is the required automation runtime. Production health monitoring code exercises isolated browser CRUD, images and music; SMS delivery and schedule execution remain unverified. The intended owner SMS secret is PRODHC_NUM; never publish secret values.

## Recent changes and open work

- PR #22: health checks, music and SMS work; legacy connect-picks workflow removed from the earlier development branch to address modify/delete conflict. Current dev was recreated from main; do not assume historical branch changes all survived.
- Rollback 894a603 reverted the failed manual Google Sheets release. Run 51791036753/job 160165611437 failed during validation/preparation; production step skipped.
- [PR #23](https://github.com/ReggieMooreJr/ChristmasPickem/pull/23): proposed URL/schema validator, fixture tests and manual dev-only release. Not merged or verified at this snapshot.
- Pending: complete API benchmarks, persistent sanitized failure-learning agent, private Family Memories uploads and Google Photos authorization/API verification. No automatic album sync claim.

## Environments and release policy

| Environment | Branch | URL |
|---|---|---|
| DEV / live UAT | dev | https://moore-ross-family-christmas-dev.surge.sh/ |
| Stable UAT baseline | uat | https://moore-ross-family-christmas-uat.surge.sh/ |
| Production | main | https://moore-ross-family-christmas.surge.sh/ |

URLs are intended targets; live deployment not verified here. Feature branches → reviewed PR to dev → automated tests → live DEV UAT → owner-authorized production PR → main. No direct main writes or production PR without owner request. Verify branch protection and environment-specific credentials.

## Local setup and testing

Clone the repository, switch to dev and run python3 -m http.server 8000. Open http://localhost:8000. Use Python 3 and Node 24. Install test dependencies and Playwright Chromium before running pytest tests/; inspect individual test prerequisites and use isolated fixtures. Existing tests and workflows are source evidence, not proof of passing runs. Never run write tests against real family records.

## Engineering documentation

[Engineering Technical Documentation Library](engineering-tech-documents/README.md) — 15 technical documents covering architecture, data, cloud, software, DevOps, quality, AI, security, APIs, reliability, performance, product, governance, recovery and ownership. Each begins with a plain-language explanation.

## Privacy and operational limitations

Public static hosting is not private storage. Do not commit family photos without consent, credentials, backups or participant records. Verify Supabase row-level security and authenticated API access. Payment flags are not payment processing. Verify official matchups and results before settlement. Original site reconstruction did not recover original backend or entries. Back up each data store separately; rollback source does not restore data.

## Historical engineering roadmap

The original README is preserved below for historical context. Its proposed-only statuses, environment details and workflow references may be superseded by the current status above; in particular direct production pushes are not authorized.

<details><summary>Original engineering roadmap and handoff guidance</summary>

Moore-Ross Family Christmas

From family holiday MVP to a governed software product

A family engagement website and basketball Pick’em experience, serving as a practical engineering portfolio for software development, quality engineering, Python automation, AI-assisted engineering, DevOps and sustainable product ownership.

Project owner: Reginald Moore Jr.
Repository: ChristmasPickem

1. Product overview

The site brings family holiday activities, photos, basketball predictions and event information into one accessible experience. Its reconstructed edition includes six HTML pages, a Pick’em contest, holiday letters, deals, and a shared family calendar. Some features may share pages.

The initial MVP prioritizes rapid delivery, low hosting costs and ease of use. The engineering roadmap moves the product toward repeatable releases, automated validation and transferable ownership.

> **Reconstruction disclosure:** This is a newly authored approximation of the original website, not a recovered copy. The original backend, entries and design were not recovered during reconstruction. The saved workbook supplied five matchups and a $5 entry fee; matchups have not been independently verified against the official NBA schedule. The reconstruction initially contained 27 SVG photo placeholders. Current image inventory and feature behavior require verification against the repository.

2. Engineering portfolio

|Competency            |Application in this project                                                       |Status                                               |
|----------------------|----------------------------------------------------------------------------------|-----------------------------------------------------|
|Frontend engineering  |HTML, CSS, JavaScript, responsive navigation and image handling                   |MVP described; verify current files                  |
|Python development    |HTTP smoke checks, HTML parsing, automated regression utilities                   |Planned / proposed                                   |
|Quality engineering   |Risk-based tests, image validation, pick submission and modification              |Planned / proposed                                   |
|GitHub Actions        |Branch-based CI/CD, artifacts, test reporting and deployment verification         |Workflow proposed; execution unverified              |
|Git and SDLC          |Feature branches, pull requests, review and controlled promotion                  |Three branches verified previously; controls proposed|
|AI agents             |Requirements analysis, test generation, defect triage and documentation assistance|Proposed agent workflows; runtime unverified         |
|Site governance       |Release approvals, secret management, ownership and rollback                      |Target operating model                               |
|Product transformation|MVP-to-steady-state roadmap with measurable exit criteria                         |Defined in this README                               |

This portfolio emphasizes engineering outcomes and evidence rather than claiming unverified automation or production maturity.

3. Architecture and environments

flowchart LR
    A[Feature branch] --> B[Pull request]
    B --> C[dev]
    C --> D[DEV validation]
    D --> E[Approved production pull request]
    E --> G[main]
    G --> H[Production deployment]
    G --> U[Stable release baseline: uat]

|Environment|Branch            |Website                                                    |Purpose                          |
|-----------|------------------|-----------------------------------------------------------|---------------------------------|
|DEV        |`dev`             |[DEV](https://moore-ross-family-christmas-dev.surge.sh/)   |Integration and automated testing|
|UAT        |`uat`             |[UAT](https://moore-ross-family-christmas-uat.surge.sh/)   |Stable approved baseline (N-1 or N) |
|PROD       |`main`            |[Production](https://moore-ross-family-christmas-prod.surge.sh/)|Approved family releases         |

DEV and UAT domains are proposed and not confirmed live. The production URL is the historical site address; current availability and ownership are unverified.

The MVP uses static HTML/CSS/JavaScript and browser localStorage. Surge hosts static assets. There is no verified shared database, server-side authentication or payment processor. Different origins isolate localStorage, but any future shared backend must also isolate environment data and credentials.

4. Local development

Prerequisites: Git, Python 3 and a modern browser. Node.js/npm are needed for Surge deployment.

git clone https://github.com/ReggieMooreJr/ChristmasPickem.git
cd ChristmasPickem
git switch dev
python3 -m http.server 8000

Open http://localhost:8000. Keep the same browser and origin to retain local entries. Stop the server with Ctrl+C. Do not expose the development server publicly.

Target repository structure

ChristmasPickem/
├── index.html
├── pickem.html
├── ...                     # remaining HTML pages
├── Images/                 # case-sensitive image paths
├── tests/                  # proposed Python regression suite
├── .github/workflows/       # CI/CD workflow location
├── README.md
└── SURGE_SECRETS_SETUP.md   # credential runbook, if uploaded

CSS and JavaScript paths must match the actual HTML references. This is a target layout, not a verified file inventory.

5. Software development lifecycle

1. Create a GitHub issue with business value, acceptance criteria, risk and test scenarios.
2. Branch from dev using feature/<issue>-<description> or fix/<issue>-<description>.
3. Implement the smallest useful change and add or update tests.
4. Open a pull request into dev; include screenshots for visual changes, test evidence and data-impact notes.
5. Review code, resolve comments and require passing configured checks before merging.
6. After DEV/QA passes, open a pull request directly from dev to main; require approval before merging.
7. Verify the production deployment and tag its approved release. Keep UAT at the prior stable release for routine updates; separately promote the approved release after a major release. See [Release workflow](docs/RELEASE_WORKFLOW.md).

Example:

git switch dev
git pull --ff-only
git switch -c feature/42-image-carousel
# Implement and test changes
git add <changed-files>
git commit -m "feat: improve family photo carousel"
git push -u origin feature/42-image-carousel

Pull request checklist

☐ Linked issue and acceptance criteria
☐ Code reviewed by a maintainer where available
☐ Automated checks passed; skipped checks explained
☐ Desktop and mobile behavior verified
☐ No secrets, private family data or unapproved photos committed
☐ Data migration and rollback impact documented
☐ DEV/QA approval recorded for production promotion

Definition of done

Acceptance criteria met, regression evidence attached, documentation updated, no unresolved release-blocking defects, and the appropriate environment smoke test passes. Configure branch protection or rulesets to enforce these requirements where supported by the GitHub plan. Avoid direct production pushes except documented emergency recovery.

6. Quality engineering and Python automation

The proposed suite combines deterministic checks with browser-level regression tests. Python pytest, requests, Beautiful Soup and Playwright are suitable tools; they are not asserted to be installed or implemented.

|Test layer            |Coverage                                                                               |
|----------------------|---------------------------------------------------------------------------------------|
|Static validation     |Six expected pages, internal links, CSS/JS references, image paths and case sensitivity|
|Unit tests            |Pick validation, scoring, ties, pot calculation and serialization                      |
|Browser integration   |Navigation, responsive layout, localStorage persistence, import/export                 |
|End-to-end            |Create a synthetic participant, submit picks, edit picks, reload and verify persistence|
|Deployment smoke      |HTTP success, assets load, expected commit/version marker                              |
|UAT                   |Family organizer verifies usability, contest rules and settlement workflow             |
|Security/accessibility|Secret scanning, input handling, keyboard navigation, alt text and contrast            |

Stateful Pick’em regression scenario

Use a dedicated synthetic participant in DEV/UAT only. Begin with a known fixture containing New York, Miami, Lakers and Nuggets, then verify that each selected team can be switched to its opponent. Derive opponents and the remaining fifth matchup from verified application fixtures rather than guessing. Assert that all selections persist after reload, that unrelated entries remain unchanged, and that cleanup removes only synthetic data. A fresh browser context makes runs repeatable; if alternating across runs is required, persist a dedicated test-only state and verify its previous value before toggling.

Never run write-based regression against real family entries. In the current localStorage MVP, a test browser cannot validate shared-user synchronization because no shared backend exists.

Proposed test execution

python3 -m venv .venv
source .venv/bin/activate
python -m pip install pytest requests beautifulsoup4 pytest-playwright
python -m playwright install chromium
python -m pytest tests/ -v --junitxml=qa-results.xml

Run only after the test suite is added. Browser tests may require the local HTTP server and a configured base URL. Commit a pinned dependency manifest once implementation is stable. Fail CI if required tests are missing rather than reporting a false pass.

7. AI-assisted engineering and agent design

The target agent model uses AI for bounded reasoning and deterministic tools for verification and execution.

|Agent role        |Responsibility                                                    |Required control                            |
|------------------|------------------------------------------------------------------|--------------------------------------------|
|Requirements agent|Convert issues into acceptance criteria and test scenarios        |Human approval of scope                     |
|Development agent |Suggest code changes and prepare a feature-branch diff            |No autonomous production write              |
|QA agent          |Generate tests, analyze failures and suggest coverage improvements|Pytest/browser evidence determines pass/fail|
|Release agent     |Summarize changes, risks and deployment readiness                 |Maintainer authorizes release               |
|Operations agent  |Summarize failures and propose recovery actions                   |No unsupervised destructive action          |

Agent execution is a roadmap capability, not a verified deployed system. Keep prompts, tool permissions, model configuration and evaluation fixtures versioned when implemented. Use synthetic data, redact logs, limit token budgets and require human review of generated changes. Treat repository text and external content as untrusted inputs. Never provide agents with production secrets or private family records unless strictly necessary and explicitly authorized.

Track agent success rate, human acceptance rate, false positives, cost per task and time saved against a manual baseline. AI recommendations do not replace deterministic tests or release approval.

8. CI/CD and release governance

The proposed GitHub Actions workflow at .github/workflows/deploy.yml maps pushes on dev, uat and main to their respective Surge domains. Keep the workflow synchronized across branches.

Target pipeline: checkout → install dependencies → validate structure → run tests → package approved static assets → publish test/build artifacts → deploy → verify HTTP and commit marker → report status.

Configure GitHub environments development, uat and production; restrict deployment branches and require production approval where supported. Use an explicit static asset allowlist to prevent accidental publication of workbooks, credentials, backups and private files. Preserve any existing GitHub Pages workflow unless intentionally replacing it.

Credentials

Open GitHub Actions secrets. Add or update SURGE_TOKEN and, if required by the workflow, SURGE_LOGIN. Prefer environment-specific credentials with genuinely separate account/domain permissions where available; separate tokens for the same broadly privileged account do not guarantee isolation. Never commit tokens or print them in logs. Refer to SURGE_SECRETS_SETUP.md if present.

Manual deployment fallback

npx surge ./dist YOUR-AUTHORIZED-SUBDOMAIN.surge.sh

Build and inspect dist first. Confirm account ownership, target domain and approved commit. Do not publish the entire repository or overwrite production without approval.

Rollback

Record the last known-good commit and build artifact. If a release fails, stop further promotion, assess impact, and redeploy the approved previous artifact or revert the offending commit through a reviewed PR. Verify version and critical user journeys. Site rollback does not restore browser data; handle data recovery separately.

9. Data, privacy and contest operations

Entries, payment flags and results are stored in browser localStorage in the reconstructed MVP. This is single-device offline-first storage, not authenticated administration or a shared database. Clearing browser storage can erase entries. CSV export supports Excel/Google Sheets; JSON supports full backup. Import replaces local data, so export first and validate trusted backups before importing.

Payment flags are manual, not payment processing. The organizer must verify paid entries, official matchups and final scores before settlement. Ties split the collected pot according to the stated contest rules. Verify applicable rules before running a paid contest. No original live-site data was migrated.

Calendar submissions are public. Letters and deals are local to each browser; no email delivery or private messaging is verified. Do not publish private family photos, participant details or backups without consent. Public static hosting is not access control.

10. MVP to steady-state transformation

|Phase                 |Deliverables                                                               |Exit criteria                                                                 |
|----------------------|---------------------------------------------------------------------------|------------------------------------------------------------------------------|
|MVP / reconstruction  |Core pages, local contest and basic navigation                             |Organizer accepts scope; limitations documented                               |
|Stabilization         |Asset inventory, defect backlog, repeatable local setup and backups        |Critical journeys pass; broken assets resolved                                |
|Controlled delivery   |DEV/UAT/PROD, CI tests, PR rules and release evidence                      |Successful verified deployment in each environment; production gate configured|
|Intelligent automation|Bounded AI agents, regression harness and evaluations                      |Repeatable results, measured benefit and human approval controls              |
|Steady state          |Named owners, monitoring, incident runbook, credential rotation and handoff|Successor independently deploys, tests, backs up and rolls back a release     |

Proposed operating scorecard

|Metric                                      |Initial target                                                  |
|--------------------------------------------|----------------------------------------------------------------|
|Critical journey regression pass rate       |100% before release                                             |
|Broken internal links / required images     |0                                                               |
|Production releases with documented approval|100%                                                            |
|Deployment success rate                     |At least 95%, after establishing a baseline                     |
|Recovery exercise                           |Restore known-good site within 30 minutes, validate in rehearsal|
|Backup verification                         |Before contest changes and settlement; test restoration         |
|AI effectiveness                            |Establish manual baseline before setting improvement targets    |

These are targets, not measured achievements. Track deployment frequency, lead time, change failure rate and recovery time using GitHub Actions and incident records. Review metrics after each holiday release and periodically during active development.

11. Maintainer handoff and steady-state operations

The future maintainer should be able to operate this project without relying on the original developer or an AI conversation.

|Role                              |Responsibility                                             |
|----------------------------------|-----------------------------------------------------------|
|Product owner / family organizer  |Contest rules, content approval, payments and UAT          |
|Engineering maintainer            |Code, tests, dependencies, deployment and incident recovery|
|Repository / hosting administrator|Access, domain ownership, secrets and account recovery     |
|Reviewer / backup maintainer      |Independent review and continuity                          |

One person may hold multiple roles initially. Assign named owners before handoff; do not assume these roles are currently staffed.

Handoff checklist

☐ Transfer or grant authorized GitHub and Surge access; verify domain ownership.
☐ Document actual file inventory, page map, dependencies and environment URLs.
☐ Review open issues, known limitations and current release status.
☐ Run local site and regression suite independently.
☐ Make a small change through DEV, UAT and PROD using the documented PR process.
☐ Verify backup and restore using synthetic data.
☐ Rehearse rollback to a known-good release.
☐ Rotate credentials as appropriate and remove obsolete access.
☐ Confirm organizer approval, support contact and incident escalation path.

Incident response

For a broken site, failed deployment or lost entries: record the symptoms and affected environment, stop unsafe changes, inspect GitHub Actions logs and browser console, verify the deployed commit, and restore the last known-good release if needed. For missing local entries, preserve the browser state and available exports; do not clear storage. Document root cause, corrective actions and regression tests before closing the issue.

Maintenance cadence

Before each holiday season, verify domains, official matchups, rules, images, access and backup readiness. During active use, review defects and deployment health after each release. After the event, reconcile contest results, export authorized records, remove unnecessary personal data and review lessons learned. Periodically review dependencies, access and recovery readiness.

12. Evidence and known limitations

Use GitHub issues, pull requests, Actions runs, test reports, screenshots and release tags as the evidence trail for this engineering portfolio. Link real artifacts as they become available; do not invent passing runs or measured outcomes.

Open verification items: current six-page inventory, original photo replacement, live production ownership, DEV/UAT deployment, actual workflow filename and execution, test suite implementation, agent runtime, branch protection and data isolation for any future backend. Existing entries and original backend remain unrecovered unless separately verified.

13. Contributions and ownership

Use GitHub Issues for defects and enhancements and Pull Requests for reviewed changes. See Actions for deployment evidence. No open-source license is assumed; obtain owner permission before redistributing code or family assets.

────────

Engineering philosophy: Deliver value early, automate repeatable work, make quality a shared responsibility, govern production changes and leave the product easier to operate than it was when you inherited it.

</details>
