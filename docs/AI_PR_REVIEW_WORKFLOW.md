# AI PR review and remediation
Owner: Reginald L. Moore Jr. | 2026-12-28

1. On an open same-repository feature PR targeting dev, an authorized collaborator posts `/ai-review` in Conversation. The bot replies with advisory review comments and tags the requester.
2. Select suggestions and post `/ai-fix Fix [specific issue]; acceptance criteria: [test]`. This is explicit authorization for those changes only.
3. The second action proposes a restricted patch, tests it without model secrets, and updates the same branch after the ai-remediation environment approval. Review the new commit independently. No merge or production deployment.

Setup: add OPENAI_API_KEY repository secret, optionally AI_PR_MODEL variable, and configure ai-remediation environment with required reviewers and prevent self-review. Workflows must exist on default branch before issue_comment triggers work. Verify release/quality-gate.sh exists. Repository write/maintain/admin permission required; read-only reviewers cannot invoke paid or write operations. GitHub token pushes may not trigger ordinary PR workflows; manually rerun required checks or configure an approved GitHub App token separately. API usage incurs costs. Only selected source diffs are sent to model; do not include private family data. Review comments are PR conversation comments, not email or inline review submissions.

Limits: only existing changed JS/CSS/HTML/docs/tests files are eligible; backend, workflows and dependencies require manual review. Forks and protected branches rejected. No execution or end-to-end validation performed yet. Configure environment approval before enabling remediation.
