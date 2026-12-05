// A copy of https://ktane.timwi.de/More/ChallengeBombRestrictedManuals.json
// (the repository doesn't allow it to be fetched from other sites)
import restrictedManuals from "../Data/ChallengeBombRestrictedManuals.json";

/** File names (without ".html") of manuals that can't be used in the Challenge Bomb Site. */
const RESTRICTED = new Set(
  // Entries are "<module file name>\<sheet>", e.g. "Black Hole\optimized (Quinn Wuest)"
  restrictedManuals.Restricted.map((entry) => entry.replace("\\", " "))
);

/** The manual's file name on the repository (without ".html"), if it's a repository manual. */
const getManualFileName = (manualUrl: string) => {
  const match = manualUrl.match(/^https:\/\/ktane\.timwi\.de\/HTML\/([^?#]+)\.html/);
  if (!match) return undefined;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return undefined;
  }
};

/** The manual can't be used in the Challenge Bomb Site (CBS). */
const isCbsRestricted = (manualUrl: string) => {
  const fileName = getManualFileName(manualUrl);
  return fileName !== undefined && RESTRICTED.has(fileName);
};

export { getManualFileName, isCbsRestricted };
