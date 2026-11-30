# ADR 0001: Observable context rather than server context

Status: proposed; research acceptance pending.

## Decision
Use locally extracted visible message text as the measurement input. Report observed tokens separately from user-configured handoff pressure. Never label the result as remaining server context. Unknown budgets suppress percentage display; unknown extraction coverage disables automatic submission.

## Alternatives
- Undocumented conversation endpoints: rejected for initial implementation due to authentication, compatibility and privacy concerns.
- Character-count-only estimator: useful as explicitly labeled degraded fallback, not as BPE parity.
- Asking the assistant for exact context utilization: no authoritative measurement established.

## Consequences
Compaction, hidden instructions, attachments, tools and unloaded history are not observable in full. A cumulative ledger can overestimate active context and incomplete extraction can underestimate it. User override and manual handoff remain available. Revisit only with documented evidence of a supported measurement interface.

Refs #3, #5, #9.
