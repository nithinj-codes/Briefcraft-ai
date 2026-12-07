import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowRight, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { deleteBrief, listBriefs } from "@/lib/server-fns";
import { getDeviceToken } from "@/lib/briefHistory";
import { downloadBriefPdf } from "@/lib/briefPdf";
import HistoryCard from "@/components/history/HistoryCard";
import DeleteBriefDialog from "@/components/history/DeleteBriefDialog";

export const Route = createFileRoute("/history")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "My Brief History — BriefCraft AI" },
      {
        name: "description",
        content:
          "Every project brief you have generated, saved privately to this browser and ready to reopen, edit, download or delete.",
      },
    ],
  }),
  component: HistoryPage,
});

function searchText(item) {
  const brief = item.brief || {};
  const parts = [item.title, item.request];

  ["confirmed_requirements", "deliverables"].forEach((key) => {
    const rows = Array.isArray(brief[key]) ? brief[key] : [];
    rows.forEach((row) => parts.push(row.requirement || row.item || ""));
  });

  return parts.filter(Boolean).join(" ").toLowerCase();
}

function HistoryPage() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      const token = getDeviceToken();
      if (!token) {
        if (alive) setStatus("blocked");
        return;
      }

      try {
        const res = await listBriefs({ data: { token } });
        if (!alive) return;
        if (res?.ok) {
          setItems(res.items || []);
          setStatus("ready");
        } else {
          setStatus("error");
        }
      } catch {
        if (alive) setStatus("error");
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows = needle ? items.filter((item) => searchText(item).includes(needle)) : items;
    return sort === "oldest" ? [...rows].reverse() : rows;
  }, [items, query, sort]);

  function handleDownload(item) {
    downloadBriefPdf(item);
    toast.success("Brief downloaded");
  }

  async function handleConfirmDelete() {
    const target = pendingDelete;
    if (!target) return;
    setPendingDelete(null);

    try {
      const res = await deleteBrief({ data: { token: getDeviceToken(), id: target.id } });
      if (!res?.ok) throw new Error(res?.error || "That brief could not be deleted.");
      setItems((previous) => previous.filter((item) => item.id !== target.id));
      toast.success("Brief deleted");
    } catch (error) {
      toast.error(error?.message || "That brief could not be deleted.");
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-10 md:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-primary">
            My Brief History
          </p>
          <h1 className="mt-2 text-[clamp(1.6rem,3.5vw,2.15rem)] font-bold leading-tight tracking-[-0.02em] text-foreground">
            Saved briefs
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            {status === "ready"
              ? `${items.length} ${items.length === 1 ? "brief" : "briefs"} saved in this browser`
              : "Every brief you generate is saved here automatically."}
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          New brief
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-[340px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search briefs, clients, deliverables…"
            aria-label="Search briefs"
            className="h-10 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
          {[
            { key: "newest", label: "Newest" },
            { key: "oldest", label: "Oldest" },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setSort(option.key)}
              aria-pressed={sort === option.key}
              className={cn(
                "h-8 rounded-md px-3 text-[12px] font-medium transition-colors",
                sort === option.key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        {status === "loading" ? (
          <div className="space-y-3">
            {[0, 1, 2].map((row) => (
              <div key={row} className="h-32 animate-pulse rounded-lg border border-border bg-card" />
            ))}
          </div>
        ) : null}

        {status === "blocked" ? (
          <div className="rounded-lg border border-border bg-card p-8 text-center">
            <h2 className="text-[1.0625rem] font-semibold text-foreground">
              This browser blocks local storage
            </h2>
            <p className="mx-auto mt-2 max-w-[420px] text-[13px] leading-relaxed text-muted-foreground">
              BriefCraft keeps your history private by storing its access key in this browser. With
              storage blocked there is no way to tell your briefs from anyone else&apos;s, so
              history cannot be shown. Briefs you generate still work normally.
            </p>
          </div>
        ) : null}

        {status === "error" ? (
          <div className="rounded-lg border border-border bg-card p-8 text-center">
            <h2 className="text-[1.0625rem] font-semibold text-foreground">
              History could not be loaded
            </h2>
            <p className="mx-auto mt-2 max-w-[420px] text-[13px] leading-relaxed text-muted-foreground">
              Check your connection and reload this page. Your saved briefs are still there.
            </p>
          </div>
        ) : null}

        {status === "ready" && items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-card p-10 text-center">
            <h2 className="text-[1.0625rem] font-semibold text-foreground">No briefs saved yet</h2>
            <p className="mx-auto mt-2 max-w-[380px] text-[13px] leading-relaxed text-muted-foreground">
              Generate your first brief and it will appear here automatically — with its checklist
              progress, ready to reopen or edit.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Create a brief
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : null}

        {status === "ready" && items.length > 0 && visible.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-8 text-center">
            <h2 className="text-[1.0625rem] font-semibold text-foreground">No matching briefs</h2>
            <p className="mx-auto mt-2 max-w-[380px] text-[13px] leading-relaxed text-muted-foreground">
              Nothing in your history matches &ldquo;{query.trim()}&rdquo;.
            </p>
          </div>
        ) : null}

        {visible.length > 0 ? (
          <div className="space-y-3">
            {visible.map((item) => (
              <HistoryCard
                key={item.id}
                item={item}
                onDownload={handleDownload}
                onDelete={setPendingDelete}
              />
            ))}
          </div>
        ) : null}
      </div>

      <p className="mt-8 border-t border-border pt-5 text-[12px] leading-relaxed text-muted-foreground">
        Briefs are saved privately to this browser and stay available after a refresh or reopening
        the app. No other visitor can open them. Clearing this browser&apos;s site data removes
        access to them.
      </p>

      <DeleteBriefDialog
        open={Boolean(pendingDelete)}
        title={pendingDelete?.title || "This brief"}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
