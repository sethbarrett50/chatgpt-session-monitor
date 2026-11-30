# Foundation acceptance

Phase 1 foundation uses strict TypeScript, Manifest V3, npm lockfile installation and local bundling. Run `npm ci --ignore-scripts`, `npm run typecheck`, and `npm test`. Build reproducibility is checked by hashing clean output from repeated builds. Browser acceptance is tracked separately in #4 and #34; passing synthetic checks does not establish live compatibility.

The extension is not yet a complete user-facing product. No automatic submission, telemetry or exact server context claims are authorized. Issue #11 also requires administrator-configured branch protection.
