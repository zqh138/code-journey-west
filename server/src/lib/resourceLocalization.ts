export type ResourceType = "video" | "article" | "book";

type ResourceLike = {
  title: string;
  url: string;
  type?: string;
};

type LocalizeContext = {
  roadmapTitle?: string | null;
  nodeLabel?: string | null;
  resourceIndex?: number;
};

type Platform = {
  label: string;
  hosts: string[];
  buildUrl: (query: string) => string;
};

const ARTICLE_PLATFORMS: Platform[] = [
  {
    label: "知乎文章",
    hosts: ["zhihu.com", "www.zhihu.com", "zhuanlan.zhihu.com"],
    buildUrl: (query) => `https://www.zhihu.com/search?type=content&q=${encodeURIComponent(query)}`
  },
  {
    label: "掘金文章",
    hosts: ["juejin.cn"],
    buildUrl: (query) => `https://juejin.cn/search?query=${encodeURIComponent(query)}`
  },
  {
    label: "CSDN文章",
    hosts: ["csdn.net", "blog.csdn.net", "so.csdn.net"],
    buildUrl: (query) => `https://so.csdn.net/so/search?q=${encodeURIComponent(query)}`
  }
];

const VIDEO_PLATFORMS: Platform[] = [
  {
    label: "B站视频",
    hosts: ["bilibili.com", "www.bilibili.com", "search.bilibili.com"],
    buildUrl: (query) => `https://search.bilibili.com/all?keyword=${encodeURIComponent(query)}`
  }
];

const BOOK_PLATFORMS: Platform[] = [
  {
    label: "豆瓣图书",
    hosts: ["douban.com", "book.douban.com", "search.douban.com"],
    buildUrl: (query) => `https://search.douban.com/book/subject_search?search_text=${encodeURIComponent(query)}`
  }
];

function normalizeResourceType(type?: string, url?: string): ResourceType {
  if (type === "video" || type === "article" || type === "book") return type;
  const lower = String(url ?? "").toLowerCase();
  if (lower.includes("bilibili.com") || lower.includes("youtube.com") || lower.includes("youtu.be")) return "video";
  return "article";
}

function hasChinese(text: string | null | undefined) {
  return /[\u4e00-\u9fff]/.test(text ?? "");
}

function compactText(text: string | null | undefined) {
  return String(text ?? "")
    .replace(/学习路径|学习路线|路线图|roadmap|Roadmap/gi, " ")
    .replace(/[()（）[\]【】]/g, " ")
    .replace(/[^\u4e00-\u9fff\w#+.-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function dedupeParts(parts: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of parts) {
    const key = part.toLowerCase();
    if (!part || seen.has(key)) continue;
    seen.add(key);
    out.push(part);
  }
  return out;
}

function buildQuery(resource: ResourceLike, context: LocalizeContext) {
  const parts = dedupeParts(
    [context.nodeLabel, resource.title, context.roadmapTitle]
      .map((item) => compactText(item))
      .filter(Boolean)
  );
  return parts.join(" ") || "编程 学习资源";
}

function hostMatches(hostname: string, patterns: string[]) {
  return patterns.some((pattern) => hostname === pattern || hostname.endsWith(`.${pattern}`));
}

function getHostname(url: string) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function getPlatforms(type: ResourceType) {
  if (type === "video") return VIDEO_PLATFORMS;
  if (type === "book") return BOOK_PLATFORMS;
  return ARTICLE_PLATFORMS;
}

function findPlatformByHost(type: ResourceType, url: string) {
  const hostname = getHostname(url);
  return getPlatforms(type).find((platform) => hostMatches(hostname, platform.hosts)) ?? null;
}

function needsLocalization(type: ResourceType, url: string) {
  return !findPlatformByHost(type, url);
}

function hashText(text: string) {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 33 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pickPlatform(type: ResourceType, query: string, resourceIndex = 0) {
  const platforms = getPlatforms(type);
  if (platforms.length === 1) return platforms[0]!;
  const index = (hashText(`${type}:${query}:${resourceIndex}`) + resourceIndex) % platforms.length;
  return platforms[index]!;
}

function fallbackTitle(type: ResourceType, context: LocalizeContext, platformLabel: string) {
  const base =
    compactText(context.nodeLabel) || compactText(context.roadmapTitle) || (type === "video" ? "入门讲解" : "延伸阅读");
  return `${platformLabel}：${base}`;
}

export function localizeChineseResource<T extends ResourceLike>(resource: T, context: LocalizeContext): T & { type: ResourceType } {
  const type = normalizeResourceType(resource.type, resource.url);
  const query = buildQuery(resource, context);
  const existingPlatform = findPlatformByHost(type, resource.url);

  if (!needsLocalization(type, resource.url)) {
    const title = hasChinese(resource.title)
      ? resource.title
      : fallbackTitle(type, context, existingPlatform?.label ?? (type === "video" ? "中文视频" : "中文文章"));
    return { ...resource, title, type };
  }

  const platform = pickPlatform(type, query, context.resourceIndex ?? 0);
  return {
    ...resource,
    title: fallbackTitle(type, context, platform.label),
    url: platform.buildUrl(query),
    type
  };
}

export function localizeChineseResources<T extends ResourceLike>(resources: T[], context: LocalizeContext) {
  return resources.map((resource, index) => localizeChineseResource(resource, { ...context, resourceIndex: index }));
}

