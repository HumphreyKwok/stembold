// Runs in every page: turns the painter on or off to match the two switches.
(() => {
  const settingsStore = globalThis.StemboldSettings;
  const painter = globalThis.StemboldPainter;

  // Embedded frames follow the site in the address bar, not their own address.
  const siteHost = () => {
    const { ancestorOrigins, href } = location;
    const top = ancestorOrigins.length > 0 ? ancestorOrigins[ancestorOrigins.length - 1] : href;
    try {
      return new URL(top).hostname;
    } catch {
      return "";
    }
  };

  const apply = (settings) =>
    settingsStore.isOn(settings, siteHost()) ? painter.start() : painter.stop();

  if (!document.body) return; // For example, a standalone SVG file.

  // Lets the popup tell whether this page is running the script.
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "stembold:ping") sendResponse(true);
  });

  settingsStore.onChange(apply);
  settingsStore
    .load()
    .then(apply)
    .catch((error) => console.error("Stembold could not start:", error));
})();
