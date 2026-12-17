export const themes = {
  indigo: { accent: "#5b5ef4", accentLt: "#ededfe" },
  cyan: { accent: "#0891b2", accentLt: "#e0f7fa" },
  purple: { accent: "#7c3aed", accentLt: "#ede9fe" },
  green: { accent: "#059669", accentLt: "#ecfdf5" },
  amber: { accent: "#d97706", accentLt: "#fffbeb" },
  rose: { accent: "#e11d48", accentLt: "#fff1f2" }
} as const;

export type ThemeKey = keyof typeof themes;

export function applyTheme(key: string | null | undefined) {
  const themeKey = (key && key in themes ? key : "indigo") as ThemeKey;
  const t = themes[themeKey];
  const root = document.documentElement;
  root.style.setProperty("--accent", t.accent);
  root.style.setProperty("--accent-lt", t.accentLt);
  localStorage.setItem("theme", themeKey);
  document.dispatchEvent(new CustomEvent("sf_theme_changed", { detail: { key: themeKey } }));
  return themeKey;
}

export function getSavedTheme(): ThemeKey {
  const saved = localStorage.getItem("theme");
  if (saved && saved in themes) return saved as ThemeKey;
  return "indigo";
}

