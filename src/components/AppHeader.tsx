import { Link, useLocation } from "react-router-dom";
import { Bookmark, Newspaper } from "lucide-react";

export function AppHeader() {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-40 bg-background/85 backdrop-blur border-b border-border safe-top">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold">
          <span className="h-8 w-8 rounded-lg gradient-brand grid place-items-center text-primary-foreground">
            <Newspaper className="h-4 w-4" />
          </span>
          <span className="text-base tracking-tight">
            Insurance<span className="text-primary">time</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            to="/bookmarks"
            aria-label="Αγαπημένα"
            className={`h-10 w-10 grid place-items-center rounded-lg transition-colors ${
              pathname === "/bookmarks" ? "text-primary bg-primary/10" : "text-foreground hover:bg-muted"
            }`}
          >
            <Bookmark className="h-5 w-5" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
