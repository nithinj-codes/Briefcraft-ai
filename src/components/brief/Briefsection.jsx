import { useState } from "react";
import { Check, Copy, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { sectionToText } from "@/lib/briefSections";
import { cn } from "@/lib/utils";
import useCopy from "@/lib/useCopy";
import CopyFallbackDialog from "@/components/brief/CopyFallbackDialog";
import BriefSectionBody from "@/components/brief/BriefSectionBody";
import BriefSectionFields from "@/components/brief/BriefSectionFields";

const actionClass =
  "inline-flex h-11 w-11 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:h-9 sm:w-9";

export default function BriefSection({ meta, index, brief, onUpdate, startEditing = false }) {
  const [editing, setEditing] = useState(Boolean(startEditing));
  const [copied, setCopied] = useState(false);
  const { copy, fallbackText, clearFallback } = useCopy();

  async function handleCopy() {
    const ok = await copy(sectionToText(meta.key, brief));
    if (!ok) return;
    setCopied(true);
    toast.success(`${meta.title} copied`);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <section id={meta.key} className="scroll-mt-24 rounded-lg border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-start sm:justify-between md:px-5">
        <div className="flex gap-3">
          <span className="mt-1 font-mono text-[12px] text-muted-foreground">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <h2 className="text-[1.25rem] font-semibold leading-snug tracking-[-0.01em] text-foreground">
              {meta.title}
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{meta.hint}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-start">
          <button type="button" onClick={handleCopy} aria-label="Copy section" className={actionClass}>
            {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setEditing((value) => !value)}
            aria-label={editing ? "Finish editing" : "Edit section"}
            aria-pressed={editing}
            className={cn(
              actionClass,
              editing && "border-primary/40 bg-accent text-accent-foreground hover:text-accent-foreground",
            )}
          >
            {editing ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="px-4 py-4 md:px-5">
        {editing ? (
          <BriefSectionFields meta={meta} brief={brief} onUpdate={onUpdate} />
        ) : (
          <BriefSectionBody meta={meta} brief={brief} onUpdate={onUpdate} />
        )}
      </div>

      <CopyFallbackDialog text={fallbackText} onClose={clearFallback} />
    </section>
  );
}
