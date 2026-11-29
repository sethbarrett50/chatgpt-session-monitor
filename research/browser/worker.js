chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id || sender.frameId !== 0 ||
      !sender.url || new URL(sender.url).origin !== 'https://chatgpt.com' ||
      message?.type !== 'probe-ping') return;
  reply({ ok: true });
});
