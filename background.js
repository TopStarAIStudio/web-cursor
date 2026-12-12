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
// Keyboard shortcut (Alt+Shift+C by default) turns the cursor on or off everywhere.
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-cursor") return;
  const { enabled } = await chrome.storage.sync.get({ enabled: true });
  await chrome.storage.sync.set({ enabled: !enabled });
});

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg === "inject-all") {
    injectIntoOpenTabs().then(() => reply(true));
    return true;
  }
});
