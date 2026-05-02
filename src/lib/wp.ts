export const WP_BASE = "https://insurancetime.gr/wp-json/wp/v2";

export interface WPPost {
  id: number;
  date: string;
  slug: string;
  link: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  categories: number[];
  _embedded?: {
    "wp:featuredmedia"?: Array<{
      source_url?: string;
      media_details?: { sizes?: Record<string, { source_url: string }> };
      alt_text?: string;
    }>;
    author?: Array<{ name: string; avatar_urls?: Record<string, string> }>;
    "wp:term"?: Array<Array<{ id: number; name: string; taxonomy: string }>>;
  };
}

export function getFeaturedImage(post: WPPost, size: "medium" | "large" | "full" = "large"): string | null {
  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  if (!media) return null;
  return media.media_details?.sizes?.[size]?.source_url ?? media.source_url ?? null;
}

export function getAuthor(post: WPPost): string {
  return post._embedded?.author?.[0]?.name ?? "";
}

export function getCategories(post: WPPost): string[] {
  const terms = post._embedded?.["wp:term"]?.flat() ?? [];
  return terms.filter((t) => t.taxonomy === "category").map((t) => t.name);
}

export function decodeHTML(s: string): string {
  if (typeof window === "undefined") return s;
  const el = document.createElement("textarea");
  el.innerHTML = s;
  return el.value;
}

export async function fetchPosts(page = 1, perPage = 10): Promise<WPPost[]> {
  const url = `${WP_BASE}/posts?_embed=1&page=${page}&per_page=${perPage}`;
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 400) return []; // out of range
    throw new Error(`Failed to fetch posts (${res.status})`);
  }
  return res.json();
}

export async function fetchPost(id: number): Promise<WPPost> {
  const res = await fetch(`${WP_BASE}/posts/${id}?_embed=1`);
  if (!res.ok) throw new Error(`Failed to fetch post (${res.status})`);
  return res.json();
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("el-GR", {
      day: "numeric", month: "long", year: "numeric",
    });
  } catch {
    return iso;
  }
}
