(() => {
  const { load, save, isSiteOn, withSite } = globalThis.StemboldSettings;

  const HINTS = {
    blocked: "Chrome does not let extensions change this page.",
    reload: "Reload this page once to start.",
    failed: "Could not save that. Close this and try again.",
  };

  const everywhere = document.getElementById("everywhere");
  const site = document.getElementById("site");
  const siteName = document.getElementById("site-name");
  const hint = document.getElementById("hint");

  const showHint = (text) => {
    hint.textContent = text;
    hint.hidden = text === "";
  };

  const hostOf = (url) => {
    try {
      const { protocol, hostname } = new URL(url);
      return protocol === "https:" || protocol === "http:" ? hostname : "";
    } catch {
      return "";
    }
  };

  const isRunningIn = async (tabId) => {
    try {
      return await chrome.tabs.sendMessage(tabId, { type: "stembold:ping" }, { frameId: 0 });
    } catch {
      return false; // No script in this tab: it was opened before installing, or is blocked.
    }
  };

  const render = (settings, host) => {
    everywhere.checked = settings.enabled;
    site.checked = host !== "" && isSiteOn(settings, host);
    site.disabled = host === "" || !settings.enabled;
    siteName.textContent = host || "this site";
  };

  const start = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const host = hostOf(tab?.url ?? "");
    render(await load(), host);

    const update = async (change) => {
      try {
        const next = change(await load());
        await save(next);
        render(next, host);
      } catch {
        render(await load(), host);
        showHint(HINTS.failed);
      }
    };
    everywhere.addEventListener("change", () =>
      update((settings) => ({ ...settings, enabled: everywhere.checked })),
    );
    site.addEventListener("change", () =>
      update((settings) => withSite(settings, host, site.checked)),
    );

    if (await isRunningIn(tab?.id)) return;
    showHint(host === "" ? HINTS.blocked : HINTS.reload);
  };

  start().catch(() => showHint(HINTS.failed));
})();
