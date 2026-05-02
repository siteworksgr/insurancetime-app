import { useEffect, useRef, useState, useCallback } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { PostCard } from "@/components/PostCard";
import { fetchPosts, type WPPost } from "@/lib/wp";
import { toast } from "sonner";

const PER_PAGE = 10;

const Index = () => {
  const [posts, setPosts] = useState<WPPost[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  // Pull-to-refresh (touch)
  const startY = useRef<number | null>(null);
  const [pullY, setPullY] = useState(0);

  useEffect(() => {
    document.title = "InsuranceTime — Νέα ασφαλιστικής αγοράς";
    const meta = document.querySelector('meta[name="description"]');
    const desc = "Διαβάστε τα τελευταία νέα από το insurancetime.gr σε μια γρήγορη mobile εφαρμογή.";
    if (meta) meta.setAttribute("content", desc);
    else {
      const m = document.createElement("meta");
      m.name = "description"; m.content = desc;
      document.head.appendChild(m);
    }
  }, []);

  const load = useCallback(async (p: number, replace = false) => {
    setLoading(true); setError(null);
    try {
      const data = await fetchPosts(p, PER_PAGE);
      if (data.length < PER_PAGE) setDone(true);
      setPosts((prev) => (replace ? data : [...prev, ...data]));
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Σφάλμα φόρτωσης";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(1, true); }, [load]);

  // Infinite scroll
  useEffect(() => {
    if (done || loading) return;
    const el = sentinel.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        const next = page + 1;
        setPage(next);
        load(next);
      }
    }, { rootMargin: "400px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, [page, done, loading, load]);

  const refresh = useCallback(async () => {
    setRefreshing(true); setDone(false); setPage(1);
    await load(1, true);
    setRefreshing(false);
    toast.success("Ενημερώθηκε");
  }, [load]);

  // Touch pull-to-refresh
  useEffect(() => {
    const onStart = (e: TouchEvent) => {
      if (window.scrollY === 0) startY.current = e.touches[0].clientY;
    };
    const onMove = (e: TouchEvent) => {
      if (startY.current == null) return;
      const dy = e.touches[0].clientY - startY.current;
      if (dy > 0 && window.scrollY === 0) setPullY(Math.min(dy, 80));
    };
    const onEnd = () => {
      if (pullY > 60) refresh();
      setPullY(0);
      startY.current = null;
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
    };
  }, [pullY, refresh]);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />

      {/* Pull-to-refresh indicator */}
      <div
        className="flex items-center justify-center overflow-hidden transition-all"
        style={{ height: pullY || (refreshing ? 48 : 0) }}
      >
        <RefreshCw className={`h-5 w-5 text-primary ${refreshing ? "animate-spin" : ""}`} />
      </div>

      <main className="max-w-2xl mx-auto px-4 py-4 pb-12">
        <section className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight">Τελευταία νέα</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Ασφαλιστική αγορά · insurancetime.gr
          </p>
        </section>

        {posts.length === 0 && loading && (
          <div className="grid grid-cols-1 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-xl bg-muted animate-pulse h-72" />
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {posts.map((p) => <PostCard key={p.id} post={p} />)}
        </div>

        <div ref={sentinel} className="h-10" />

        {loading && posts.length > 0 && (
          <div className="flex justify-center py-6">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}

        {done && posts.length > 0 && (
          <p className="text-center text-sm text-muted-foreground py-6">
            Είδατε όλα τα άρθρα.
          </p>
        )}

        {error && posts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">{error}</p>
            <button
              onClick={() => load(1, true)}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium"
            >
              Δοκιμάστε ξανά
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
