export type PrimaryLanguage =
  | "javascript" | "python" | "java" | "cpp"
  | "go" | "rust" | "typescript" | "csharp"
  | "swift" | "kotlin" | "php" | "ruby";

export interface LanguageInfo {
  id: PrimaryLanguage;
  name: string;
  abbr: string;
  desc: string;
  color: string;
  heat: "极热" | "热门" | "稳定";
}

export const LANGUAGES: LanguageInfo[] = [
  { id: "javascript", name: "JavaScript", abbr: "JS", desc: "网页的灵魂，前端必学", color: "#f7df1e", heat: "极热" },
  { id: "python", name: "Python", abbr: "Py", desc: "AI时代最热门，语法最简洁", color: "#3776AB", heat: "极热" },
  { id: "java", name: "Java", abbr: "Jv", desc: "企业级开发首选，就业最稳定", color: "#ED8B00", heat: "极热" },
  { id: "cpp", name: "C++", abbr: "C++", desc: "性能之王，游戏/系统开发必备", color: "#00599C", heat: "热门" },
  { id: "go", name: "Go", abbr: "Go", desc: "云原生时代新宠，高并发利器", color: "#00ADD8", heat: "热门" },
  { id: "rust", name: "Rust", abbr: "Rs", desc: "最安全的系统语言，未来之选", color: "#CE422B", heat: "热门" },
  { id: "typescript", name: "TypeScript", abbr: "TS", desc: "JavaScript的超集，大厂标配", color: "#3178C6", heat: "极热" },
  { id: "csharp", name: "C#", abbr: "C#", desc: "微软生态，游戏开发Unity首选", color: "#239120", heat: "热门" },
  { id: "swift", name: "Swift", abbr: "Sw", desc: "苹果生态开发，iOS必学", color: "#FA7343", heat: "热门" },
  { id: "kotlin", name: "Kotlin", abbr: "Kt", desc: "Android现代开发首选", color: "#7F52FF", heat: "热门" },
  { id: "php", name: "PHP", abbr: "PHP", desc: "Web后端老将，建站首选", color: "#777BB4", heat: "稳定" },
  { id: "ruby", name: "Ruby", abbr: "Rb", desc: "优雅简洁，快速原型开发", color: "#CC342D", heat: "稳定" },
];

const LS_KEY = "primaryLanguage";

export function getPrimaryLanguage(): PrimaryLanguage | null {
  return localStorage.getItem(LS_KEY) as PrimaryLanguage | null;
}

export function setPrimaryLanguage(lang: PrimaryLanguage) {
  localStorage.setItem(LS_KEY, lang);
}

export function getLanguageInfo(lang?: PrimaryLanguage | null): LanguageInfo | undefined {
  if (!lang) return undefined;
  return LANGUAGES.find((l) => l.id === lang);
}

export function toPracticeLanguage(lang: PrimaryLanguage): string {
  const map: Partial<Record<PrimaryLanguage, string>> = {
    javascript: "javascript",
    typescript: "javascript",
    python: "python",
    java: "java",
    cpp: "cpp",
    go: "go",
  };
  return map[lang] ?? "";
}

export function toProjectLanguage(lang: PrimaryLanguage): string {
  const map: Partial<Record<PrimaryLanguage, string>> = {
    javascript: "javascript",
    typescript: "javascript",
    python: "python",
    java: "java",
    go: "go",
  };
  return map[lang] ?? "";
}

export function toCareerCategory(lang: PrimaryLanguage): string {
  const map: Record<PrimaryLanguage, string> = {
    javascript: "frontend",
    typescript: "frontend",
    python: "ai",
    java: "backend",
    cpp: "game",
    go: "cloud",
    rust: "backend",
    csharp: "game",
    swift: "mobile",
    kotlin: "mobile",
    php: "backend",
    ruby: "backend",
  };
  return map[lang] ?? "all";
}

export function toCompetitionCategory(lang: PrimaryLanguage): string {
  const map: Record<PrimaryLanguage, string> = {
    javascript: "web",
    typescript: "web",
    python: "ai",
    java: "algorithm",
    cpp: "algorithm",
    go: "algorithm",
    rust: "algorithm",
    csharp: "algorithm",
    swift: "algorithm",
    kotlin: "algorithm",
    php: "web",
    ruby: "web",
  };
  return map[lang] ?? "all";
}

export function toGuideSection(lang: PrimaryLanguage): string {
  const map: Record<PrimaryLanguage, string> = {
    javascript: "web-basics",
    typescript: "web-basics",
    python: "ai-ml",
    java: "backend-dev",
    cpp: "choose-first-language",
    go: "backend-dev",
    rust: "choose-first-language",
    csharp: "choose-first-language",
    swift: "mobile-dev",
    kotlin: "mobile-dev",
    php: "backend-dev",
    ruby: "backend-dev",
  };
  return map[lang] ?? "choose-first-language";
}
