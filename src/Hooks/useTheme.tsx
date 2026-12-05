import { useLayoutEffect } from "react";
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
