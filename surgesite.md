Moore-Ross Christmas Pick’em — Surge credentials runbook

Repository: https://github.com/ReggieMooreJr/ChristmasPickem

1. Verify account access

Preferred email: mikodad@gmail.com (ownership not verified). The existing password and token are unknown. On a trusted Mac or PC with Node.js installed, run:

npm install -g surge
surge login --browser
surge whoami
surge list

Confirm that the production domain appears under an account authorized to publish it. If it does not, contact the original owner or Surge support to recover authorized access. Do not delete the live site or assume a new account owns it. For password recovery see https://surge.sh/help/resetting-your-password.

2. Environment mapping

|GitHub branch   |GitHub environment|Surge domain                            |
|----------------|------------------|----------------------------------------|
|dev             |development       |moore-ross-family-christmas-dev.surge.sh|
|Upgrades-Preview|uat               |moore-ross-family-christmas-uat.surge.sh|
|main            |production        |moore-ross-family-christmas-prod.surge.sh    |

DEV and UAT domains are proposed and not yet verified.

3. Generate a dedicated CI token

After confirming access, run:

surge tokens add --domain moore-ross-family-christmas-prod.surge.sh --domain moore-ross-family-christmas-dev.surge.sh --domain moore-ross-family-christmas-uat.surge.sh -m "ChristmasPickem GitHub Actions"

If the command rejects an unclaimed domain, establish authorized access to that domain first. Copy the generated token directly into GitHub Secrets. Never paste it into chat, source code, screenshots, or this document.

4. Add secrets (including from iPhone)

Open https://github.com/ReggieMooreJr/ChristmasPickem/settings/secrets/actions in Safari while signed into GitHub with repository administration access. Request Desktop Website if necessary.

1. Select New repository secret.
2. Name: SURGE_TOKEN. Value: the dedicated token generated above. Select Add secret.
3. If retaining compatibility with the previous workflow, add SURGE_LOGIN with the verified account email. Current Surge CLI authentication only requires the token.
4. Do not store your Surge password in GitHub.

For stronger isolation, use Settings > Environments and create development, uat, and production. Mint a separate domain-scoped token for each environment and store each under the same name SURGE_TOKEN in its environment. Restrict each environment to its corresponding branch and configure production approval if supported by your GitHub plan. Remove the repository-wide token after all three environment secrets are verified to avoid fallback.

5. Workflow authentication

The existing proposed workflow selects the environment by branch. Its deployment step can use:

- name: Deploy website
  env:
    SURGE_TOKEN: ${{ secrets.SURGE_TOKEN }}
  run: |
    test -n "$SURGE_TOKEN" || { echo "Missing SURGE_TOKEN"; exit 1; }
    surge whoami
    surge ./dist "${{ steps.config.outputs.domain }}"

This assumes the earlier configuration step with ID config and a built dist folder. Ensure the workflow is present on all three branches. Never echo the token.

6. Rotate or replace secrets

1. Generate a replacement token with the same required domain scope.
2. Return to GitHub Settings > Secrets and variables > Actions (or the relevant environment settings).
3. Select the edit control beside SURGE_TOKEN, paste the replacement, and save. Existing values cannot be read back.
4. Run the workflow on DEV, then UAT, and verify the authorized production deployment when appropriate.
5. After confirming every consumer has migrated, run surge tokens list, identify the old token ID, and revoke only that token using surge tokens rem <old-token-id>. If compromised, revoke immediately instead.
6. Update SURGE_LOGIN if the authorized account changes; changing the email alone does not grant domain access.

7. Validate and troubleshoot

• GitHub Actions: https://github.com/ReggieMooreJr/ChristmasPickem/actions
• Missing secret: verify name, environment, and permissions.
• Authentication failure: check token validity and rotate if necessary.
• Domain permission failure: verify ownership and token scope; do not overwrite or tear down the site.
• Successful deployment: check the correct URL, images, navigation and version.txt against the commit SHA.
• Keep DEV/UAT pick data separate from production. Never run write-based QA tests against live family picks.

References

• https://surge.sh/docs/guides/github-actions
• https://surge.sh/docs/cli/reference
• https://surge.sh/help/resetting-your-password

No credentials are embedded in this file. No secrets, repository files or live deployments were changed while preparing this guide.