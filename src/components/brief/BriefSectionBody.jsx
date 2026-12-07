import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import DeliverableProgress from "@/components/brief/DeliverableProgress";

function Empty({ children }) {
  return <p className="text-[13px] italic text-muted-foreground">{children}</p>;
}

export default function BriefSectionBody({ meta, brief, onUpdate }) {
  const rows = Array.isArray(brief[meta.key]) ? brief[meta.key] : [];

  if (meta.key === "original_request") {
    return (
      <pre className="whitespace-pre-wrap break-words rounded-lg border border-border bg-background p-4 font-mono text-[13px] leading-relaxed text-foreground">
        {brief.original_request || "—"}
      </pre>
    );
  }

  if (!rows.length) return <Empty>Nothing identified in the client&apos;s message.</Empty>;

  if (meta.key === "confirmed_requirements") {
    return (
      <ol className="space-y-4">
        {rows.map((row, index) => (
          <li key={index} className="flex gap-3">
            <span className="mt-0.5 font-mono text-[12px] text-primary">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] leading-relaxed text-foreground">{row.requirement}</p>
              {row.evidence ? (
                <p className="mt-1.5 border-l-2 border-border pl-3 font-mono text-[12px] leading-relaxed text-muted-foreground">
                  &ldquo;{row.evidence}&rdquo;
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    );
  }

  if (meta.key === "unclear_wording") {
    return (
      <ol className="space-y-5">
        {rows.map((row, index) => (
          <li key={index} className="flex gap-3">
            <span className="mt-0.5 font-mono text-[12px] text-primary">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[13px] font-medium text-foreground">
                &ldquo;{row.phrase}&rdquo;
              </p>
              <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">{row.issue}</p>
              {row.assumption ? (
                <div className="mt-2 rounded-md border border-primary/20 bg-accent px-3 py-2">
                  <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-accent-foreground">
                    Assumption to confirm
                  </span>
                  <p className="mt-1 text-[13px] leading-relaxed text-foreground">{row.assumption}</p>
                </div>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    );
  }

  if (meta.key === "missing_decisions") {
    return (
      <ol className="space-y-4">
        {rows.map((row, index) => (
          <li key={index} className="flex gap-3">
            <span className="mt-0.5 font-mono text-[12px] text-primary">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium leading-relaxed text-foreground">{row.decision}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                {row.why_it_matters}
              </p>
            </div>
          </li>
        ))}
      </ol>
    );
  }

  if (meta.key === "deliverables") {
    const toggle = (index) => {
      onUpdate(
        meta.key,
        rows.map((row, i) => (i === index ? { ...row, done: !row.done } : row)),
      );
    };

    return (
      <div className="space-y-3">
        <DeliverableProgress rows={rows} />
        <ul className="space-y-1">
        {rows.map((row, index) => (
          <li key={index}>
            <button
              type="button"
              role="checkbox"
              aria-checked={Boolean(row.done)}
              onClick={() => toggle(index)}
              className="flex w-full items-start gap-3 rounded-md px-1 py-2 text-left transition-colors hover:bg-secondary"
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border",
                  row.done
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card",
                )}
              >
                {row.done ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block text-[14px] leading-relaxed text-foreground",
                    row.done && "text-muted-foreground line-through",
                  )}
                >
                  {row.item}
                </span>
                <span
                  className={cn(
                    "mt-1 inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[12px] uppercase tracking-[0.1em]",
                    row.status === "confirmed"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700",
                  )}
                >
                  {row.status === "confirmed" ? "Confirmed" : "Assumed"}
                </span>
              </span>
            </button>
          </li>
        ))}
        </ul>
      </div>
    );
  }

  return (
    <ol className="space-y-4">
      {rows.map((row, index) => (
        <li key={index} className="flex gap-3">
          <span className="mt-0.5 font-mono text-[12px] text-primary">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-medium leading-relaxed text-foreground">{row.question}</p>
            {row.why ? (
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{row.why}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
