import { Link } from "react-router-dom";
import { Bookmark, Trash2 } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { useBookmarks } from "@/lib/bookmarks";
import { decodeHTML, formatDate } from "@/lib/wp";

const Bookmarks = () => {
  const { items, remove } = useBookmarks();

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="max-w-2xl mx-auto px-4 py-4 pb-12">
        <h1 className="text-2xl font-bold tracking-tight mb-1">Αγαπημένα</h1>
        <p className="text-sm text-muted-foreground mb-5">Άρθρα αποθηκευμένα στη συσκευή σας.</p>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <div className="h-14 w-14 rounded-full bg-muted grid place-items-center mx-auto mb-4">
              <Bookmark className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground mb-4">Δεν έχετε αποθηκεύσει άρθρα ακόμα.</p>
            <Link to="/" className="text-primary font-medium underline">Περιήγηση άρθρων</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {items.map((b) => (
              <article key={b.id} className="bg-card rounded-xl shadow-card overflow-hidden flex">
                <Link to={`/post/${b.id}`} className="shrink-0">
                  {b.image ? (
                    <img src={b.image} alt="" className="w-28 h-full object-cover aspect-square" />
                  ) : (
                    <div className="w-28 h-full aspect-square gradient-brand" />
                  )}
                </Link>
                <div className="flex-1 p-3 min-w-0">
                  <Link to={`/post/${b.id}`}>
                    <h2 className="font-semibold leading-snug line-clamp-2 hover:text-primary transition-colors">
                      {decodeHTML(b.title)}
                    </h2>
                  </Link>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-muted-foreground">{formatDate(b.date)}</span>
                    <Button
                      size="icon" variant="ghost"
                      aria-label="Αφαίρεση"
                      onClick={() => remove(b.id)}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Bookmarks;
