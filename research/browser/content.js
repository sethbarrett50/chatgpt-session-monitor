// Does not read conversation contents or send network requests.
chrome.runtime.sendMessage({type: 'probe-ping'}, response => {
  if (chrome.runtime.lastError || response?.ok !== true) {
    console.info('[session-monitor probe] worker unavailable');
    return;
  }
  console.info('[session-monitor probe] worker reachable');
});
