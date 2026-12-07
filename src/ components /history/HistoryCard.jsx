import { Link } from "@tanstack/react-router";
import { Download, Pencil, Trash2 } from "lucide-react";
import { formatGeneratedAt } from "@/lib/briefSections";

const actionClass =
  "inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-secondary";

const deleteClass =
  "inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive";

function preview(text) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= 180) return clean;
  return `${clean.slice(0, 177).trimEnd()}…`;
}

export default function HistoryCard({ item, onDownload, onDelete }) {
  const deliverables = Array.isArray(item.brief?.deliverables) ? item.brief.deliverables : [];
  const done = deliverables.filter((row) => row.done).length;

  return (
    <article className="rounded-lg border border-border bg-card p-4 md:p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-[1.0625rem] font-semibold leading-snug tracking-[-0.01em] text-foreground">
            {item.title || "Untitled brief"}
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            {preview(item.request) || "No client message stored."}
          </p>
          <p className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12px] text-muted-foreground">
            <span>{formatGeneratedAt(item.created_date || item.generated_at) || "Just now"}</span>
            <span aria-hidden="true">·</span>
            <span>{deliverables.length} deliverables</span>
            <span aria-hidden="true">·</span>
            <span>{done} complete</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2 md:shrink-0">
          <Link
            to="/brief"
            search={{ id: item.id }}
            className="inline-flex h-9 items-center rounded-md bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Open Brief
          </Link>
          <Link to="/brief" search={{ id: item.id, edit: true }} className={actionClass}>
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Link>
          <button type="button" onClick={() => onDownload(item)} className={actionClass}>
            <Download className="h-3.5 w-3.5" />
            PDF
          </button>
          <button type="button" onClick={() => onDelete(item)} className={deleteClass}>
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
