# ADR 0003: Scoped foundational implementation gate

Status: accepted upon merge; Phase 0 remains incomplete.

## Decision
Permit Phase 1 build tooling, strict types, synthetic fixtures, minimal MV3 scaffold and CI. Permit isolated observation and estimation algorithms against synthetic fixtures once their foundation lands. These are not evidence of real browser compatibility. No live automatic submission or release until relevant research and safety acceptance gates pass.

## Outstanding gates
- #3: product budgets remain unknown absent evidence.
- #4–5: real Brave and Chrome capability and extraction coverage.
- #6: reproducible dependencies and browser performance.
- #7: threat model acceptance.
- #8: live handoff behavior and draft preservation.
- #9: final architecture review and closure only after outstanding evidence.

## Boundaries
Retain ADR 0001 and 0002 privacy constraints. No external telemetry, credential access, private endpoints, transcript persistence by default or invented utilization. Automatic handoff remains disabled by default; ambiguous coverage or outcomes fail closed. Synthetic tests must be labeled as such. Production release requires real-browser acceptance.
