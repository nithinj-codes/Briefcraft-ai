import { Copy, Download, Plus, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

const iconButton =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:text-foreground";

export default function BriefMobileBar({ onCopyAll, onDownload, onRegenerate, onNewRequest, regenerating }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 py-3 backdrop-blur md:hidden">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCopyAll}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-[13px] font-semibold text-primary-foreground"
        >
          <Copy className="h-4 w-4" />
          Copy Full Brief
        </button>
        <button type="button" onClick={onDownload} aria-label="Download brief" className={iconButton}>
          <Download className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onRegenerate}
          disabled={regenerating}
          aria-label="Regenerate analysis"
          className={cn(iconButton, "disabled:opacity-60")}
        >
          <RefreshCw className={cn("h-4 w-4", regenerating && "animate-spin")} />
        </button>
        <button type="button" onClick={onNewRequest} aria-label="Start new request" className={iconButton}>
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
