# Browser capability spike

Refs #4. Load research/browser as an unpacked extension in a disposable Brave or Chrome profile. Navigate to chatgpt.com and inspect the developer console for the probe message. Visit a different origin and verify no injection. Stop the service worker in the extensions inspection UI, reload the target page and verify it wakes. Repeat with Brave Shields enabled and record browser versions and observed results.

The probe does not read messages or credentials. It uses only the storage permission (reserved for a later persistence experiment) and a scoped content script. Remove the extension after testing. No actual browser results are claimed in this commit.
