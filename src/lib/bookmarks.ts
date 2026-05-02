import { useEffect, useState, useCallback } from "react";
import type { WPPost } from "./wp";

const KEY = "insurancetime_bookmarks_v1";

export interface BookmarkedPost {
  id: number;
  title: string;
  excerpt: string;
  date: string;
  image: string | null;
  link: string;
  savedAt: number;
}

function read(): BookmarkedPost[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function write(items: BookmarkedPost[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("bookmarks-changed"));
}

export function useBookmarks() {
  const [items, setItems] = useState<BookmarkedPost[]>([]);

  useEffect(() => {
    setItems(read());
    const handler = () => setItems(read());
    window.addEventListener("bookmarks-changed", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("bookmarks-changed", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const isBookmarked = useCallback((id: number) => items.some((i) => i.id === id), [items]);

  const toggle = useCallback((post: WPPost, image: string | null, plainExcerpt: string) => {
    const current = read();
    const exists = current.find((i) => i.id === post.id);
    let next: BookmarkedPost[];
    if (exists) {
      next = current.filter((i) => i.id !== post.id);
    } else {
      next = [
        {
          id: post.id,
          title: post.title.rendered,
          excerpt: plainExcerpt,
          date: post.date,
          image,
          link: post.link,
          savedAt: Date.now(),
        },
        ...current,
      ];
    }
    write(next);
  }, []);

  const remove = useCallback((id: number) => {
    write(read().filter((i) => i.id !== id));
  }, []);

  return { items, isBookmarked, toggle, remove };
}
