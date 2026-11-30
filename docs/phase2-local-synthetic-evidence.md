# Local synthetic acceptance evidence — 2026-11-30

User-reported results on Debian 13.7, Node 22.23.4 and Brave 157.1.99.55:

- Commit 40e6bc51e9a5b35483ef866cdf273fffc03c70fb: 58/58 unit/integration tests and 11/11 graphical native DOM checks passed.
- Expanded fixture after #104: 19/19 graphical native DOM checks passed (report supplied by user; exact local SHA not independently recorded in that report).
- Earlier headless Brave runner timed out and left disposable browser processes, subsequently cleaned up. This PR corrects process group handling and permits a bounded BROWSER_TIMEOUT_MS setting. The local headless fix is not yet verified.

These are synthetic results only. Authenticated ChatGPT observation, live route ownership and privacy acceptance remain outstanding. No private conversation content is included.
