# Branch policy

Require pull requests targeting dev and main, block force pushes and deletion, and require current-head success for research-check, extension-check, extraction-fixtures, browser-probe-audit and tokenizer-parity. Enable strict up-to-date required checks. Prefer squash merges for feature PRs. Promote dev to main only with authorization. Do not treat missing checks as successful.

Repository administration is not available to the connected GitHub integration. An administrator must configure and verify these rules in Settings > Rules > Rulesets. Documentation validation remains conditional inside the always-reporting research-check workflow. Until branch rules are verified, issue #11 remains open.

The extension-check job also validates same-repository PR branch direction. This is a CI safeguard, not a substitute for server-side rules; it does not authorize a promotion or prevent direct pushes by itself. External contributions require a maintainer-owned integration branch under this policy.
