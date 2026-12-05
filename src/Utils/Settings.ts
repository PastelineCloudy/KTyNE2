import { useSyncExternalStore } from "react";

type Theme = "system" | "light" | "dark";

/** Every setting, with its default value. */
const SETTING_DEFAULTS = {
  pageCloseConfirmation: false,
  theme: "light" as Theme,
  /** The Edgework dialog shows one text field rather than the full form. */
  edgeworkSingleField: false,
  /** Warn before opening a manual that isn't allowed in the Challenge Bomb Site. */
  cbsWarnings: true,
  /** Clicking a manual in the search list opens a new tab, rather than a preview tab the next one replaces. */
  alwaysOpenNewTab: false,
  /** Only offer manuals in this language (or English, if a module has none); "" for every language. */
  manualLanguage: "",
};

type Settings = typeof SETTING_DEFAULTS;
type SettingId = keyof Settings;

const storageKey = (id: SettingId) => `KTyNE:setting-${id}`;

const readSetting = <K extends SettingId>(id: K): Settings[K] => {
  try {
    const raw = localStorage.getItem(storageKey(id));
    if (raw !== null) {
      const value = JSON.parse(raw);
      if (typeof value === typeof SETTING_DEFAULTS[id]) return value;
    }
  } catch {
    // Fall back to the default for a corrupt value
  }
  return SETTING_DEFAULTS[id];
};

const cache = new Map<SettingId, unknown>();
const listeners = new Set<() => void>();

const getSetting = <K extends SettingId>(id: K): Settings[K] => {
  if (!cache.has(id)) cache.set(id, readSetting(id));
  return cache.get(id) as Settings[K];
};

const setSetting = <K extends SettingId>(id: K, value: Settings[K]) => {
  localStorage.setItem(storageKey(id), JSON.stringify(value));
  cache.set(id, value);
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Settings changed in another tab
window.addEventListener("storage", (event) => {
  if (!event.key?.startsWith("KTyNE:setting-")) return;
  cache.clear();
  listeners.forEach((listener) => listener());
});

/** A setting's value, which re-renders the component when it changes. */
const useSetting = <K extends SettingId>(id: K): Settings[K] =>
  useSyncExternalStore(subscribe, () => getSetting(id));

export { getSetting, setSetting, useSetting };
export type { SettingId, Settings, Theme };
