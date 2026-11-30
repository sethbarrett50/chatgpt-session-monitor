# Synthetic browser observation fixture

Build using npm ci --ignore-scripts --no-audit --no-fund and npm run build. From the repository root run python3 -m http.server 8765 --bind 127.0.0.1. Open http://127.0.0.1:8765/tests/browser/observation.html in Brave and Chrome. The page uses only synthetic messages and local modules. Record browser version, commit SHA, and the displayed aggregate test result.

The fixture exercises native DOM text extraction, CSS-hidden content, duplicate identities, stream replacement, whitespace drafts, attachment markers, stop controls, and subscription cleanup. It does not exercise ChatGPT's actual selectors or certify server-side context. A passing synthetic fixture is not live acceptance. No private conversation is needed.
