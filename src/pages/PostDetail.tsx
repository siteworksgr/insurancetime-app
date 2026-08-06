import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Bookmark, BookmarkCheck, Calendar, ExternalLink, Share2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { fetchPost, decodeHTML, formatDate, getAuthor, getCategories, getFeaturedImage, type WPPost } from "@/lib/wp";
import { useBookmarks } from "@/lib/bookmarks";
import { toast } from "sonner";

const LONG_POST_WORDS = 1000;

function countWords(html: string): number {
  const text = decodeHTML(html.replace(/<[^>]+>/g, " ")).trim();
  if (!text) return 0;
  return text.split(/\s+/).length;
}

function truncateHTML(html: string, wordLimit: number): string {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;

  let wordsSeen = 0;
  let shouldStop = false;

  function truncateNode(node: Node): Node | null {
    if (shouldStop) return null;

    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || "";
      const wordArray = text.trim().split(/\s+/).filter((w) => w.length > 0);

      if (wordsSeen + wordArray.length > wordLimit) {
        const remaining = wordLimit - wordsSeen;
        let currentWord = 0;
        let cutAt = text.length;

        for (let i = 0; i < text.length; i++) {
          const isWordStart = i === 0 || /\s/.test(text[i - 1]);
          if (isWordStart && text[i].trim()) {
            if (currentWord === remaining) {
              cutAt = i;
              break;
            }
            currentWord++;
          }
        }

        node.textContent = text.slice(0, cutAt).trimEnd() + "…";
        shouldStop = true;
        return node;
      }

      wordsSeen += wordArray.length;
      return node;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const children = Array.from(el.childNodes);
      const kept: Node[] = [];

      for (const child of children) {
        const truncated = truncateNode(child);
        if (truncated) kept.push(truncated);
        if (shouldStop) break;
      }

      el.innerHTML = "";
      kept.forEach((c) => el.appendChild(c));

      if (el.childNodes.length === 0) return null;
      return el;
    }

    return node;
  }

  const children = Array.from(wrapper.childNodes);
  const kept: Node[] = [];

  for (const child of children) {
    const truncated = truncateNode(child);
    if (truncated) kept.push(truncated);
    if (shouldStop) break;
  }

  wrapper.innerHTML = "";
  kept.forEach((c) => wrapper.appendChild(c));

  return wrapper.innerHTML;
}

const PostDetail = () => {
  const { id } = useParams();
  const nav = useNavigate();
  const [post, setPost] = useState<WPPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isBookmarked, toggle } = useBookmarks();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchPost(Number(id))
      .then(setPost)
      .catch((e) => setError(e instanceof Error ? e.message : "Σφάλμα"))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (post) {
      const title = decodeHTML(post.title.rendered);
      document.title = `${title} — InsuranceTime`;
    }
  }, [post]);

  const share = async () => {
    if (!post) return;
    const url = post.link;
    const title = decodeHTML(post.title.rendered);
    if (navigator.share) {
      try { await navigator.share({ title, url }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("Σύνδεσμος αντιγράφηκε");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto p-4">
          <div className="h-8 w-24 bg-muted rounded animate-pulse mb-4" />
          <div className="aspect-[16/10] bg-muted rounded-xl animate-pulse mb-4" />
          <div className="h-8 bg-muted rounded animate-pulse mb-2" />
          <div className="h-8 w-3/4 bg-muted rounded animate-pulse mb-6" />
          <div className="space-y-2">
            {[...Array(8)].map((_, i) => <div key={i} className="h-4 bg-muted rounded animate-pulse" />)}
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-background grid place-items-center px-4">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">{error ?? "Το άρθρο δεν βρέθηκε."}</p>
          <Link to="/" className="text-primary font-medium underline">Επιστροφή</Link>
        </div>
      </div>
    );
  }

  const image = getFeaturedImage(post, "full");
  const title = decodeHTML(post.title.rendered);
  const cats = getCategories(post);
  const author = getAuthor(post);
  const saved = isBookmarked(post.id);
  const plainExcerpt = decodeHTML(post.excerpt.rendered.replace(/<[^>]+>/g, "")).trim().slice(0, 160);
  const wordCount = countWords(post.content.rendered);
  const isLong = wordCount > LONG_POST_WORDS;

  return (
    <div className="min-h-screen bg-background pb-16">
      <header className="sticky top-0 z-40 bg-background/85 backdrop-blur border-b border-border safe-top">
        <div className="max-w-2xl mx-auto px-2 h-14 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => nav(-1)} aria-label="Πίσω">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={share} aria-label="Κοινοποίηση">
              <Share2 className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost" size="icon"
              onClick={() => toggle(post, image, plainExcerpt)}
              aria-label={saved ? "Αφαίρεση από αγαπημένα" : "Αποθήκευση"}
            >
              {saved ? <BookmarkCheck className="h-5 w-5 text-primary" /> : <Bookmark className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </header>

      <article className="max-w-2xl mx-auto px-4 pt-4">
        {image && (
          <div className="rounded-xl overflow-hidden mb-5 shadow-card">
            <img src={image} alt={title} className="w-full h-auto" />
          </div>
        )}

        {cats.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {cats.map((c) => (
              <Badge key={c} variant="secondary" className="bg-secondary/10 text-secondary">{c}</Badge>
            ))}
          </div>
        )}

        <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight mb-4">{title}</h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6 pb-6 border-b border-border">
          {author && (
            <span className="flex items-center gap-1.5"><User className="h-4 w-4" />{author}</span>
          )}
          <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{formatDate(post.date)}</span>
        </div>

        {isLong ? (
          <div className="post-content text-base text-foreground">
            <div dangerouslySetInnerHTML={{ __html: truncateHTML(post.content.rendered, LONG_POST_WORDS) }} />
            <a
              href={post.link} target="_blank" rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-primary font-medium hover:underline"
            >
              Συνέχεια στο insurancetime.gr <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        ) : (
          <div
            className="post-content text-base text-foreground"
            dangerouslySetInnerHTML={{ __html: post.content.rendered }}
          />
        )}

        {!isLong && (
          <a
            href={post.link} target="_blank" rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 text-primary font-medium hover:underline"
          >
            Άνοιγμα στο insurancetime.gr <ExternalLink className="h-4 w-4" />
          </a>
        )}
      </article>
    </div>
  );
};

export default PostDetail;
