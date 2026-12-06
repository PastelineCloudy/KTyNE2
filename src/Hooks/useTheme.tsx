import { useLayoutEffect, useSyncExternalStore } from "react";
import { useSetting } from "../Utils/Settings";

/** Applies the theme setting to the page (as `data-theme` on the root element). */
export default function useTheme() {
  const theme = useSetting("theme");

  // A layout effect, so the page never paints in the wrong theme
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
}

/** The theme the page is shown in ("light" or "dark"). */
export function useResolvedTheme() {
  return useSyncExternalStore(subscribeToTheme, () =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light"
  );
}

const subscribeToTheme = (listener: () => void) => {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
};
