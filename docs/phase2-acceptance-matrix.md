# Phase 2 acceptance matrix

This matrix distinguishes implementation evidence from actual authenticated browser acceptance. Record commit SHA and browser version for every live result; do not include raw conversation content.

| Issue | Implementation PRs | Required live evidence |
| --- | --- | --- |
| #13 | #87, #91, #95, #98 | A → B → A navigation, new chat, rapid back/forward, no cross-route contamination |
| #14 | #89, #92, #96 | Rendered text, code, hidden content, message roles and stable IDs |
| #15 | #87, #95, #98 | Streaming revisions, edited prompts, regenerated replies, branch switching and virtualized history |
| #16 | #89, #92, #96 | Long histories, attachments, tools and unsupported content remain unknown or partial |
| #17 | #88, #91, #94 | Whitespace drafts, attachments, ambiguous generation controls and manual fallback |
| Browser automation | #97, #99 | Native synthetic fixture is necessary but not sufficient for live acceptance |

## Evidence record

- Tested commit SHA:
- Browser and exact version:
- OS and version:
- Unpacked MV3 extension loaded:
- Scenario name and pass/fail/blocked:
- Aggregate diagnostic observations only:
- No network/storage/submission violations observed:
- Remaining limitations:

Do not mark an issue accepted based solely on this checklist or a passing synthetic fixture. No automatic submission or exact-context claims are authorized.
