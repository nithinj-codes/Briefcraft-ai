import { Copy, Download, Plus, RefreshCw } from "lucide-react";
import { SECTION_META } from "@/lib/briefSections";
import { cn } from "@/lib/utils";

export default function BriefSidebar({
  onCopyAll,
  onDownload,
  onRegenerate,
  onNewRequest,
  regenerating,
}) {
  return (
    <aside className="hidden md:block">
      <div className="sticky top-24 space-y-3">
        <nav className="rounded-lg border border-border bg-card p-2">
          <p className="px-2 pb-2 pt-1 font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
            Quick nav
          </p>
          {SECTION_META.map((meta, index) => (
            <a
              key={meta.key}
              href={`#${meta.key}`}
              className="flex items-center gap-2.5 rounded-md px-2 py-2 text-[13px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <span className="font-mono text-[12px] text-muted-foreground/70">
                {String(index + 1).padStart(2, "0")}
              </span>
              {meta.title}
            </a>
          ))}
        </nav>

        <div className="space-y-2 rounded-lg border border-border bg-card p-3">
          <button
            type="button"
            onClick={onCopyAll}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Copy className="h-4 w-4" />
            Copy Full Brief
          </button>
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <Download className="h-4 w-4" />
            Download Brief
          </button>
          <button
            type="button"
            onClick={onRegenerate}
            disabled={regenerating}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-60"
          >
            <RefreshCw className={cn("h-4 w-4", regenerating && "animate-spin")} />
            {regenerating ? "Regenerating…" : "Regenerate Analysis"}
          </button>
          <button
            type="button"
            onClick={onNewRequest}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Plus className="h-4 w-4" />
            Start New Request
          </button>
        </div>
      </div>
    </aside>
  );
}
