# Live composer compatibility evidence — 2026-11-30

User-reported Brave DOM metadata shows three contenteditable DIV textboxes with data-composer-markdown inside form[data-chatgpt-composer]; exactly one had client rectangles. Legacy #prompt-textarea and send/stop test IDs were absent. A visible button[type=submit] with aria-label Send and a data-composer-attachments container were observed. This patch accepts the scoped rich-text editor selector and still requires a unique visible candidate. The Send button does not establish idle; attachment container presence does not establish attachment or empty state. No automatic action is added.

The report had home-feed composer markers and no legacy message elements. It does not establish selectors for populated threads. A sanitized populated-thread probe and live draft/attachment/generation verification remain necessary. Tests reproduce the reported structural shape, not an authenticated browser session.
