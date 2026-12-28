import { cacheLife, cacheTag } from "next/cache";
import type { TripCard } from "@/lib/home";

import { localHtml } from "@/lib/media";
import { API, apiHeaders } from "@/lib/backend";


export type BlogPost = {
  title: string;
  slug: string;
  excerpt: string | null;
  category: { name: string; slug: string } | null;
  tags: string[];
  image: { url: string; alt: string | null; caption: string | null; width: number | null; height: number | null } | null;
  published_at: string | null;
  updated_at: string | null;
  word_count: number;
  read_minutes: number;
  body: string;
  toc: { id: string; title: string }[];
  faqs: { question: string; answer: string }[];
  faqs_title?: string | null;
  author: { name: string; photo: string | null; bio: string | null } | null;
  trips: TripCard[];
  more: { title: string; url: string; excerpt: string | null; category: string | null; image: string | null; published_at: string | null; read_minutes: number }[];
  seo: { title?: string; description?: string; noindex?: boolean };
};

export async function getPost(slug: string): Promise<BlogPost | null> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "posts");
  try {
    const res = await fetch(`${API}/api/posts/${encodeURIComponent(slug)}`, { headers: apiHeaders() });
    if (!res.ok) return null;
    const post = (await res.json()).data as BlogPost;
    return { ...post, body: localHtml(post.body) };
  } catch {
    return null;
  }
}

export async function getPostSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("content");
  cacheTag("content", "posts");
  try {
    const res = await fetch(`${API}/api/posts`, { headers: apiHeaders() });
    return res.ok ? (await res.json()).data : [];
  } catch {
    return [];
  }
}
