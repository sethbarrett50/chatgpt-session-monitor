# Synthetic fixture contract

Fixtures contain invented messages only. Run npm test to validate the fixture against the runtime snapshot parser, including malformed fields and duplicate IDs. The parser validates structure, not authenticity or DOM completeness; it must not be used as proof of safe automatic handoff. Never commit real conversation transcripts.

Estimate validation preserves unknown budgets and coverage and rejects malformed or nonfinite values. Pressure may be non-null for a user-configured target even when the model budget is unknown; the UI must identify its basis. Structural validation does not authenticate provenance, authorize handoff, or validate browser sender identity.
