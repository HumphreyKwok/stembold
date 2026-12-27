// The two switches, shared by the content script and the popup.
(() => {
  const DEFAULTS = Object.freeze({ enabled: true, offSites: Object.freeze([]) });

  const clean = ({ enabled, offSites }) => ({
    enabled: typeof enabled === "boolean" ? enabled : DEFAULTS.enabled,
    offSites: Array.isArray(offSites)
      ? offSites.filter((site) => typeof site === "string")
      : [...DEFAULTS.offSites],
  });

  const load = async () => clean(await chrome.storage.local.get(DEFAULTS));

  const save = (settings) => chrome.storage.local.set(clean(settings));

  const onChange = (callback) => {
    chrome.storage.onChanged.addListener(async (_changes, area) => {
      if (area === "local") callback(await load());
    });
  };

  const isSiteOn = (settings, host) => !settings.offSites.includes(host);

  const isOn = (settings, host) => settings.enabled && isSiteOn(settings, host);

  const withSite = (settings, host, on) => {
    const others = settings.offSites.filter((site) => site !== host);
    return { ...settings, offSites: on ? others : [...others, host] };
  };

  globalThis.StemboldSettings = Object.freeze({
    load,
    save,
    onChange,
    isOn,
    isSiteOn,
    withSite,
  });
})();
