# Automated synthetic browser check

After npm test, run node scripts/run-browser-fixture.mjs. The default binary is google-chrome; set BROWSER_BIN to a compatible Chromium executable for local testing. The runner serves only local synthetic fixtures and built modules on a loopback ephemeral port, creates a disposable browser profile and validates the result. CI uses the installed runner Chrome binary and retains its version and aggregate checks in job logs. This checks native browser DOM semantics, not authenticated ChatGPT, Brave Shields, or live product behavior.
