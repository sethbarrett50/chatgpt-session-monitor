# Phase 2 observation threat register

| Threat | Current mitigation | Residual verification |
| --- | --- | --- |
| Hostile DOM text | Read-only extraction; no evaluation or insertion into the live page | Native fixture and live synthetic chat |
| Cross-route contamination | Epoch checks and overlapping-ID quarantine | Rapid revisits and branch switching |
| Ambiguous composer | Unknown idle/empty without positive evidence | Actual controls in Brave and Chrome |
| Transcript disclosure | Aggregate diagnostics in isolated context; no storage or transport | Browser network and storage inspection |
| Permission expansion | First-party top-frame MV3 script and manifest regression | Review built manifest |
| Remote code execution | Local build and dependency lock; no dynamic execution in observation modules | Dependency review |
| Resource exhaustion | Debounced snapshots and iterative extraction | Large-history performance evidence |

The static regression is a narrow guard against direct API introduction, not a proof of absence of all indirect data flows. Synthetic CI does not certify live ChatGPT behavior. No private transcript should be included in evidence.
