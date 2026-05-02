import { Link } from "react-router-dom";
import { Bookmark, BookmarkCheck, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { WPPost } from "@/lib/wp";
import { decodeHTML, formatDate, getCategories, getFeaturedImage } from "@/lib/wp";
import { useBookmarks } from "@/lib/bookmarks";

interface Props { post: WPPost; }

export function PostCard({ post }: Props) {
  const image = getFeaturedImage(post, "large");
  const title = decodeHTML(post.title.rendered);
  const excerptHtml = post.excerpt.rendered.replace(/<[^>]+>/g, "");
  const excerpt = decodeHTML(excerptHtml).trim().slice(0, 160);
  const cats = getCategories(post).slice(0, 2);
  const { isBookmarked, toggle } = useBookmarks();
  const saved = isBookmarked(post.id);

  return (
    <article className="group bg-card rounded-xl overflow-hidden shadow-card hover:shadow-elevated transition-shadow">
      <Link to={`/post/${post.id}`} className="block">
        {image ? (
          <div className="aspect-[16/10] overflow-hidden bg-muted">
            <img
              src={image}
              alt={title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        ) : (
          <div className="aspect-[16/10] gradient-brand" />
        )}
      </Link>
      <div className="p-4 space-y-3">
        {cats.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <Badge key={c} variant="secondary" className="bg-secondary/10 text-secondary hover:bg-secondary/20">
                {c}
              </Badge>
            ))}
          </div>
        )}
        <Link to={`/post/${post.id}`}>
          <h2 className="font-bold text-lg leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {title}
          </h2>
        </Link>
        {excerpt && (
          <p className="text-sm text-muted-foreground line-clamp-3">{excerpt}…</p>
        )}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formatDate(post.date)}</span>
          </div>
          <Button
            size="icon"
            variant="ghost"
            aria-label={saved ? "Αφαίρεση από αγαπημένα" : "Αποθήκευση"}
            onClick={(e) => {
              e.preventDefault();
              toggle(post, image, excerpt);
            }}
          >
            {saved ? (
              <BookmarkCheck className="h-5 w-5 text-primary" />
            ) : (
              <Bookmark className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
