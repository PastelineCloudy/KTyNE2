import { useSyncExternalStore } from "react";
import { getLocalStorageMap } from "./LocalStorageUtils";
import { getSetting } from "./Settings";
import fullModListRaw from "../fullList(May 19 2025).json";

type ModInfo = {
  modName: string;
  manualUrl: string;
};

const MOD_LIST_URL = "https://ktane.timwi.de/json/raw";
const MOD_LIST_CACHE_KEY = "KTyNE:modList";

type RawModule = {
  ModuleID: string;
  Name: string;
  FileName?: string;
  Sheets?: string[];
  /** The module's symbol on the repository's periodic table (e.g. "Btrs") */
  Symbol?: string;
};

type ModListCache = {
  fetchedAt: number;
  /** Module name -> its HTML manual URLs (the first is the default) */
  manuals: Record<string, string[]>;
  /** Module ID (as used by missions) -> module name */
  moduleIds: Record<string, string>;
  /** Module name -> its periodic table symbol (missing from lists cached by older versions) */
  symbols?: Record<string, string>;
};

/** Builds the manual list from the repository's raw JSON (the same URLs the repository links to). */
const parseRawModList = (raw: { KtaneModules: RawModule[] }): ModListCache => {
  const manuals: Record<string, string[]> = {};
  const moduleIds: Record<string, string> = {};
  const symbols: Record<string, string> = {};
  for (const module of raw.KtaneModules) {
    const fileName = module.FileName || module.Name;
    // Each sheet is "<suffix>|<file type>|..." e.g. " translated (Français — Piles)|html|1"
    const urls = (module.Sheets ?? [])
      .map((sheet) => sheet.split("|"))
      .filter(([, type]) => type === "html")
      .map(
        ([suffix]) =>
          `https://ktane.timwi.de/HTML/${encodeURIComponent(fileName + suffix)}.html`
      );
    if (urls.length === 0) continue;
    manuals[module.Name] = urls;
    moduleIds[module.ModuleID] = module.Name;
    if (module.Symbol) symbols[module.Name] = module.Symbol;
  }
  return { fetchedAt: Date.now(), manuals, moduleIds, symbols };
};

const loadCachedModList = (): ModListCache | null => {
  try {
    const cached = JSON.parse(localStorage.getItem(MOD_LIST_CACHE_KEY) ?? "null");
    if (cached?.manuals && cached?.moduleIds) return cached;
  } catch {
    // Ignore a corrupt cache
  }
  return null;
};

// Until the latest list loads, use the last fetched list (or the bundled one)
const cachedModList = loadCachedModList();
let fullModList: Map<string, string[]> = new Map(
  Object.entries(cachedModList?.manuals ?? fullModListRaw)
);
let moduleIdToName: Map<string, string> | null = cachedModList
  ? new Map(Object.entries(cachedModList.moduleIds))
  : null;
let modSymbols = new Map(Object.entries(cachedModList?.symbols ?? {}));
let sortedModNames = Array.from(fullModList.keys()).sort();
const modListListeners = new Set<() => void>();

let modListRequest: Promise<void> | null = null;
/** Fetches the latest manuals from the repository (once per page load). */
const refreshModList = () => {
  modListRequest ??= fetch(MOD_LIST_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((raw) => {
      const modList = parseRawModList(raw);
      fullModList = new Map(Object.entries(modList.manuals));
      moduleIdToName = new Map(Object.entries(modList.moduleIds));
      modSymbols = new Map(Object.entries(modList.symbols ?? {}));
      sortedModNames = Array.from(fullModList.keys()).sort();
      modListListeners.forEach((listener) => listener());
      try {
        localStorage.setItem(MOD_LIST_CACHE_KEY, JSON.stringify(modList));
      } catch (error) {
        console.warn("Couldn't cache the mod list", error);
      }
    })
    .catch((error) => {
      console.warn("Couldn't fetch the latest mod list", error);
      // Allow a later retry
      modListRequest = null;
    });
  return modListRequest;
};

const subscribeToModList = (listener: () => void) => {
  modListListeners.add(listener);
  return () => modListListeners.delete(listener);
};

/** The sorted names of every module with a manual; updates when the latest list loads. */
const useModList = () =>
  useSyncExternalStore(subscribeToModList, () => sortedModNames);

/** Maps a module ID (as used by missions) to its name, fetching the mod list if needed. */
const getModuleIdToName = async (): Promise<Map<string, string>> => {
  if (!moduleIdToName) await refreshModList();
  if (!moduleIdToName) throw new Error("Couldn't load the mod list");
  return moduleIdToName;
};

const setDefaultManualUrl = (modName: string, manualUrl: string) => {
  const defaultManuals = getLocalStorageMap<string>("KTyNE:defaultManuals");
  defaultManuals.set(modName, manualUrl);
  localStorage.setItem(
    "KTyNE:defaultManuals",
    JSON.stringify(Object.fromEntries(defaultManuals))
  );
};

/** Manuals that aren't translations (the originals) are treated as English. */
const ENGLISH = "English";

/** The language of a repository manual, from its sheet name, e.g. "… translated (Français — Piles) …". */
const getManualLanguage = (manualUrl: string) => {
  let fileName = manualUrl;
  try {
    fileName = decodeURIComponent(manualUrl);
  } catch {
    // Use the URL as it is
  }
  const match = fileName.match(/ translated(?: full)? \(([^—)]+?)(?: —|\))/);
  return match ? match[1].trim() : ENGLISH;
};

/** The languages manuals are available in, most common first (English first). */
const getManualLanguages = () => {
  const counts = new Map<string, number>();
  for (const manuals of fullModList.values())
    for (const manual of manuals) {
      const language = getManualLanguage(manual);
      counts.set(language, (counts.get(language) ?? 0) + 1);
    }
  counts.delete(ENGLISH);
  return [ENGLISH, ...[...counts].sort((a, b) => b[1] - a[1]).map(([language]) => language)];
};

/**
 * The manuals for a module. With a manual language setting, only those in that language
 * (or in English, if there aren't any).
 */
const getAlternateManualList = (modName: string) => {
  const manuals = fullModList.get(modName) || [];
  const language = getSetting("manualLanguage");
  if (!language) return manuals;
  const inLanguage = manuals.filter(
    (manual) => getManualLanguage(manual) === language
  );
  if (inLanguage.length > 0) return inLanguage;
  const inEnglish = manuals.filter(
    (manual) => getManualLanguage(manual) === ENGLISH
  );
  return inEnglish.length > 0 ? inEnglish : manuals;
};

const getDefaulManualUrl = (modName: string): string | undefined => {
  const defaultManuals = getLocalStorageMap<string>("KTyNE:defaultManuals");
  return defaultManuals.get(modName);
};

const getManualUrl = (modName: string): string => {
  const defaultManual = getDefaulManualUrl(modName);
  if (defaultManual) return defaultManual;

  const manuals = getAlternateManualList(modName);
  if (manuals.length > 0) return manuals[0];

  return "https://ktane.timwi.de/";
};

const parseAlternativeManualName = (text: string) => {
  const URL_PREFIX = "https://ktane.timwi.de/HTML/";
  if (!text.includes(URL_PREFIX)) return text;
  return decodeURIComponent(text).replace(URL_PREFIX, "").replace(".html", "");
};

/** The module's symbol on the repository's periodic table, if it has one. */
const getModSymbol = (modName: string) => modSymbols.get(modName);

/** The query is a module's periodic table symbol (e.g. "Btrs"), ignoring case. */
const matchesSymbol = (modName: string, query: string) =>
  query !== "" && getModSymbol(modName)?.toLowerCase() === query;

const getBestMatchIndex = (list: string[], queryTerm: string) => {
  const lowerCaseList = list.map((item) =>
    item.toLowerCase().replace("’", "'")
  );
  const query = queryTerm.toLowerCase().trim();

  if (lowerCaseList.includes(query)) return lowerCaseList.indexOf(query);
  const symbolMatch = list.findIndex((item) => matchesSymbol(item, query));
  if (symbolMatch !== -1) return symbolMatch;
  const startsWithQuery = lowerCaseList.find((item) => item.startsWith(query));
  if (startsWithQuery) return lowerCaseList.indexOf(startsWithQuery);
  return 0;
};

const getFinalModName = (modName: string, openModList: string[]): string => {
  if (!openModList.includes(modName)) return modName;

  let firstAvailableNumber = 2;
  while (openModList.includes(`${modName} (${firstAvailableNumber})`))
    firstAvailableNumber++;

  return `${modName} (${firstAvailableNumber})`;
};

const getFilteredMods = (
  list: string[],
  queryTerm: string,
  sorted: boolean = false
) => {
  let finalList;
  if (list.length < 2) return list;
  if (queryTerm === "") finalList = [...list];
  else
    finalList = list.filter(
      (mod) =>
        mod.toLowerCase().includes(queryTerm.toLowerCase()) ||
        mod.toLowerCase().replace("’", "'").includes(queryTerm.toLowerCase()) ||
        mod.replace("❖", "nonverbal simon").includes(queryTerm.toLowerCase()) ||
        mod.replace("×", "x").includes(queryTerm.toLowerCase()) ||
        mod
          .replace("ƎNA Cipher", "ena cipher")
          .includes(queryTerm.toLowerCase()) ||
        matchesSymbol(mod, queryTerm.toLowerCase().trim())
    );
  return sorted ? finalList.sort() : finalList;
};

export {
  setDefaultManualUrl,
  getDefaulManualUrl,
  getManualUrl,
  parseAlternativeManualName,
  getBestMatchIndex,
  getFinalModName,
  getManualLanguages,
  getModSymbol,
  getModuleIdToName,
  refreshModList,
  useModList,
  getAlternateManualList,
  getFilteredMods,
};
export type { ModInfo };
