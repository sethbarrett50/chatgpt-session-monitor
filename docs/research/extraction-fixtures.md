# Conversation extraction experiment

Refs #5. This is a synthetic probe, not a production ChatGPT adapter. The HTML fixture contains a user turn, assistant code block and attachment placeholder. Open the fixture through a local HTTP server and import probe.mjs from the browser console; call snapshot(document.querySelector('#conversation')). No live chat data is required.

Expected: three message records, preserved code indentation, attachment warning, unknown coverage. Modify assistant text to simulate streaming, replace a message to simulate regeneration, append a duplicate ID, and remove a turn to simulate virtualization. Each snapshot replaces the previous one; never sum successive snapshots. Coverage remains unknown even when no warnings occur.

Live verification still required: inspect sanitized DOM in Brave and Chrome, record selector stability, compare visible branch to a synthetic chat export, and test virtualized history, edited messages, regenerated turns, code, tools and attachments. Do not collect private transcripts or authentication data. This experiment does not certify real-site extraction.
