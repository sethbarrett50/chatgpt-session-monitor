chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (!sender || sender.id !== chrome.runtime.id || sender.frameId !== 0 ||
      typeof sender.url !== 'string') return;
  let origin;
  try { origin = new URL(sender.url).origin; } catch { return; }
  if (origin !== 'https://chatgpt.com' || !message ||
      typeof message !== 'object' || Array.isArray(message) ||
      Object.keys(message).length !== 1 ||
      !Object.hasOwn(message, 'type') || message.type !== 'probe-ping') return;
  reply({ ok: true });
});
