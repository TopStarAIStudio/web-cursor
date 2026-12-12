// Inject into tabs that were already open when the extension was installed,
// updated or reloaded, so it works right away without refreshing pages.
const FILES = ["cursors.js", "effects.js", "content.js"];

async function injectIntoOpenTabs() {
  const tabs = await chrome.tabs.query({});
  await Promise.all(
    tabs
      .filter((tab) => tab.id && tab.url && /^(https?|file|ftp):/.test(tab.url) && !tab.discarded)
      .map((tab) =>
        chrome.scripting
          .executeScript({ target: { tabId: tab.id, allFrames: true }, files: FILES })
          .catch(() => {}) // restricted pages (Web Store, etc.) can't be scripted
      )
  );
}

chrome.runtime.onInstalled.addListener(injectIntoOpenTabs);
// When the user grants site access later, apply to every open tab right away.
chrome.permissions.onAdded.addListener(injectIntoOpenTabs);
chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg === "inject-all") {
    injectIntoOpenTabs().then(() => reply(true));
    return true;
  }
});
