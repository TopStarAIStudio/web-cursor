const $ = (id) => document.getElementById(id);
const pad = $("pad");
const fx = createWebCursorFX(pad, { fixed: false });
const cursorStyle = document.createElement("style");
document.head.appendChild(cursorStyle);

let state = { ...WEB_CURSOR_DEFAULTS };

// Build cursor cards
for (const [key, theme] of Object.entries(WEB_CURSORS)) {
  const btn = document.createElement("button");
  btn.className = "card";
  btn.dataset.key = key;
  btn.title = theme.label;
  const sw = document.createElement("span");
  sw.className = "swatch";
  const img = document.createElement("img");
  img.src = webCursorDataUrl(theme.normal);
  img.alt = "";
  sw.appendChild(img);
  btn.setAttribute("aria-label", theme.label);
  btn.append(sw);
  btn.addEventListener("click", () => {
    save({ cursor: key });
    demo();
  });
  $("cursors").appendChild(btn);
}

// Build effect chips
for (const [key, label] of Object.entries(WEB_CURSOR_EFFECTS)) {
  const chip = document.createElement("button");
  chip.className = "chip";
  chip.dataset.key = key;
  chip.textContent = label;
  chip.addEventListener("click", () => {
    save({ effect: key });
    demo();
  });
  $("effects").appendChild(chip);
}

// Build size selector
for (const [px, label] of Object.entries(WEB_CURSOR_SIZES)) {
  const b = document.createElement("button");
  b.dataset.size = px;
  b.textContent = label;
  b.title = px + " px";
  b.addEventListener("click", () => save({ size: +px }));
  $("sizes").appendChild(b);
}

function render() {
  $("enabled").checked = state.enabled;
  $("trail").checked = state.trail;
  $("main").classList.toggle("off", !state.enabled);
  const themeKey = WEB_CURSORS[state.cursor] ? state.cursor : WEB_CURSOR_DEFAULTS.cursor;
  document.querySelectorAll(".card").forEach((c) => c.classList.toggle("active", c.dataset.key === themeKey));
  $("cursor-name").textContent = "· " + WEB_CURSORS[themeKey].label;
  document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.key === state.effect));
  // The popup itself uses the chosen cursor too
  document.querySelectorAll(".seg button").forEach((b) => b.classList.toggle("active", +b.dataset.size === +state.size));
  cursorStyle.textContent = state.enabled ? webCursorCss(webCursorTheme(state.cursor), state.size) : "";
}

function save(patch) {
  Object.assign(state, patch);
  render();
  chrome.storage.sync.set(patch);
}

function demo() {
  if (!state.enabled) return;
  const r = pad.getBoundingClientRect();
  fx.burst(r.width / 2, r.height / 2, state.effect === "none" ? "sparkle" : state.effect,
    webCursorTheme(state.cursor).palette);
}

pad.addEventListener("pointerdown", (e) => {
  const r = pad.getBoundingClientRect();
  const effect = state.effect === "none" ? "sparkle" : state.effect;
  fx.burst(e.clientX - r.left, e.clientY - r.top, effect, webCursorTheme(state.cursor).palette);
});

pad.addEventListener("pointermove", (e) => {
  if (!state.trail) return;
  const r = pad.getBoundingClientRect();
  fx.trail(e.clientX - r.left, e.clientY - r.top, webCursorTheme(state.cursor).palette);
});

$("enabled").addEventListener("change", (e) => save({ enabled: e.target.checked }));
$("trail").addEventListener("change", (e) => save({ trail: e.target.checked }));

// ---------- Make sure the current tab is actually running the cursor ----------
const FILES = ["cursors.js", "effects.js", "content.js"];

function showStatus(kind, text, btnLabel, onClick) {
  const box = $("status"), btn = $("status-btn");
  box.hidden = false;
  box.className = "status " + kind;
  $("status-text").textContent = text;
  btn.hidden = !btnLabel;
  if (btnLabel) { btn.textContent = btnLabel; btn.onclick = onClick; }
}

async function checkActiveTab() {
  $("status").hidden = true;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !/^(https?|file|ftp):/.test(tab.url || "") || /^https:\/\/chrome(webstore)?\.google\.com\/webstore/.test(tab.url)) {
    showStatus("info", "Chrome doesn't let extensions change this page. Open any normal website to see your cursor.");
    return;
  }
  const allowed = await chrome.permissions.contains({ origins: ["<all_urls>"] });
  if (!allowed) {
    showStatus("warn", "Web Cursor isn't allowed to run on websites yet.", "Allow on all sites", async () => {
      if (await chrome.permissions.request({ origins: ["<all_urls>"] })) {
        await chrome.runtime.sendMessage("inject-all").catch(() => {});
        checkActiveTab();
      }
    });
    return;
  }
  try {
    // Re-injecting is safe: the newest copy takes over and older ones detach.
    await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, files: FILES });
  } catch (e) {
    const fileHint = tab.url.startsWith("file:")
      ? " For local files, turn on “Allow access to file URLs” in the extension's details."
      : "";
    showStatus("warn", "Couldn't run on this page: " + e.message + fileHint);
  }
}

checkActiveTab();

chrome.storage.sync.get(WEB_CURSOR_DEFAULTS, (s) => {
  state = s;
  render();
  setTimeout(demo, 250);
});
