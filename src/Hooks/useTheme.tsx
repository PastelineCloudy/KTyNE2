import { useLayoutEffect, useSyncExternalStore } from "react";
import { useSetting } from "../Utils/Settings";

/** Applies the theme setting to the page (as `data-theme` on the root element). */
export default function useTheme() {
  const theme = useSetting("theme");

  // A layout effect, so the page never paints in the wrong theme
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (theme !== "system") {
      root.dataset.theme = theme;
      return;
    }
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => (root.dataset.theme = query.matches ? "dark" : "light");
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [theme]);
}

/** The theme the page is shown in ("light" or "dark"), resolving "Same as system". */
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
