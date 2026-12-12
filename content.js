(() => {
  const STYLE_ID = "__web-cursor-style";
  const CANVAS_ID = "__web-cursor-fx";

  // This script may be injected again (extension install/update, or re-inject into
  // already-open tabs). The newest copy takes over; older copies detach themselves.
  const token = {};
  globalThis.__webCursorToken = token;
  document.getElementById(STYLE_ID)?.remove();
  document.getElementById(CANVAS_ID)?.remove();

  let settings = { ...WEB_CURSOR_DEFAULTS };
  let fx = null;

  function alive() {
    if (globalThis.__webCursorToken !== token) return false;
    try { return !!chrome.runtime?.id; } catch { return false; }
  }

  function applyCursor() {
    let style = document.getElementById(STYLE_ID);
    if (!settings.enabled) {
      style?.remove();
      return;
    }
    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
    }
    style.textContent = webCursorCss(webCursorTheme(settings.cursor), settings.size);
    // Keep our style last so it wins over page styles.
    const parent = document.head || document.documentElement;
    if (style.parentNode !== parent || style !== parent.lastElementChild) parent.appendChild(style);
  }

  function getFx() {
    if (!fx || !fx.canvas.isConnected) {
      fx?.destroy();
      fx = createWebCursorFX(document.documentElement, { fixed: true, id: CANVAS_ID });
    }
    return fx;
  }

  function onPointerDown(e) {
    if (!alive()) return detach();
    if (!settings.enabled || settings.effect === "none" || e.button !== 0) return;
    getFx().burst(e.clientX, e.clientY, settings.effect, webCursorTheme(settings.cursor).palette);
  }

  // Respect the OS "reduce motion" setting: keep click effects, skip the constant trail.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function onPointerMove(e) {
    if (!alive()) return detach();
    if (!settings.enabled || !settings.trail || e.pointerType === "touch" || reducedMotion.matches) return;
    getFx().trail(e.clientX, e.clientY, webCursorTheme(settings.cursor).palette);
  }

  function onStorage(changes, area) {
    if (!alive()) return detach();
    if (area !== "sync") return;
    for (const key in changes) settings[key] = changes[key].newValue ?? WEB_CURSOR_DEFAULTS[key];
    applyCursor();
    if (!settings.enabled && fx) { fx.destroy(); fx = null; }
  }

  function detach() {
    window.removeEventListener("pointerdown", onPointerDown, true);
    window.removeEventListener("pointermove", onPointerMove, true);
    try { chrome.storage.onChanged.removeListener(onStorage); } catch {}
  }

  window.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
  window.addEventListener("pointermove", onPointerMove, { capture: true, passive: true });
  chrome.storage.onChanged.addListener(onStorage);

  chrome.storage.sync.get(WEB_CURSOR_DEFAULTS, (s) => {
    if (!alive()) return;
    settings = s;
    applyCursor();
  });

  // Some sites rebuild <head>; re-add our style once the page has loaded.
  document.addEventListener("DOMContentLoaded", () => alive() && applyCursor(), { once: true });
})();
