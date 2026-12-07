import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-[13px] leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-1 focus:ring-ring";

const ADD_LABEL = {
  confirmed_requirements: "Add requirement",
  unclear_wording: "Add phrase",
  missing_decisions: "Add decision",
  deliverables: "Add deliverable",
  questions: "Add question",
};

function blankRow(key) {
  switch (key) {
    case "confirmed_requirements":
      return { requirement: "", evidence: "" };
    case "unclear_wording":
      return { phrase: "", issue: "", assumption: "" };
    case "missing_decisions":
      return { decision: "", why_it_matters: "" };
    case "deliverables":
      return { item: "", status: "assumed", done: false };
    case "questions":
      return { question: "", why: "" };
    default:
      return {};
  }
}

function Fields({ sectionKey, row, patch }) {
  if (sectionKey === "confirmed_requirements") {
    return (
      <>
        <textarea
          rows={2}
          className={inputClass}
          value={row.requirement}
          placeholder="Requirement"
          onChange={(event) => patch({ requirement: event.target.value })}
        />
        <input
          className={cn(inputClass, "font-mono")}
          value={row.evidence}
          placeholder="Exact quote from the request"
          onChange={(event) => patch({ evidence: event.target.value })}
        />
      </>
    );
  }

  if (sectionKey === "unclear_wording") {
    return (
      <>
        <input
          className={cn(inputClass, "font-mono")}
          value={row.phrase}
          placeholder="Phrase the client used"
          onChange={(event) => patch({ phrase: event.target.value })}
        />
        <textarea
          rows={2}
          className={inputClass}
          value={row.issue}
          placeholder="Why it is unclear"
          onChange={(event) => patch({ issue: event.target.value })}
        />
        <textarea
          rows={2}
          className={inputClass}
          value={row.assumption}
          placeholder="Assumption to confirm"
          onChange={(event) => patch({ assumption: event.target.value })}
        />
      </>
    );
  }

  if (sectionKey === "missing_decisions") {
    return (
      <>
        <input
          className={inputClass}
          value={row.decision}
          placeholder="Decision the client needs to make"
          onChange={(event) => patch({ decision: event.target.value })}
        />
        <textarea
          rows={2}
          className={inputClass}
          value={row.why_it_matters}
          placeholder="Why it matters"
          onChange={(event) => patch({ why_it_matters: event.target.value })}
        />
      </>
    );
  }

  if (sectionKey === "deliverables") {
    return (
      <>
        <textarea
          rows={2}
          className={inputClass}
          value={row.item}
          placeholder="Deliverable"
          onChange={(event) => patch({ item: event.target.value })}
        />
        <div className="flex items-center gap-1.5">
          {["confirmed", "assumed"].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => patch({ status })}
              className={cn(
                "h-8 rounded-md border px-2.5 font-mono text-[12px] uppercase tracking-[0.1em] transition-colors",
                row.status === status
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <textarea
        rows={2}
        className={inputClass}
        value={row.question}
        placeholder="Question to ask the client"
        onChange={(event) => patch({ question: event.target.value })}
      />
      <input
        className={inputClass}
        value={row.why}
        placeholder="Why you are asking"
        onChange={(event) => patch({ why: event.target.value })}
      />
    </>
  );
}

export default function BriefSectionFields({ meta, brief, onUpdate }) {
  if (meta.key === "original_request") {
    return (
      <div>
        <textarea
          rows={10}
          spellCheck={false}
          className={cn(inputClass, "font-mono")}
          value={brief.original_request || ""}
          onChange={(event) => onUpdate("original_request", event.target.value)}
        />
        <p className="mt-2 text-[12px] text-muted-foreground">
          Keep this word for word — it is the client&apos;s own message.
        </p>
      </div>
    );
  }

  const rows = Array.isArray(brief[meta.key]) ? brief[meta.key] : [];

  const replace = (index, patch) => {
    onUpdate(
      meta.key,
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  };

  const remove = (index) => {
    onUpdate(
      meta.key,
      rows.filter((_, i) => i !== index),
    );
  };

  const add = () => onUpdate(meta.key, [...rows, blankRow(meta.key)]);

  return (
    <div className="space-y-3">
      {rows.map((row, index) => (
        <div key={index} className="rounded-md border border-border bg-background p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[12px] text-muted-foreground">
              {String(index + 1).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => remove(index)}
              aria-label={`Remove item ${index + 1}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 space-y-2">
            <Fields sectionKey={meta.key} row={row} patch={(patch) => replace(index, patch)} />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-dashed border-border px-3 text-[12px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
      >
        <Plus className="h-3.5 w-3.5" />
        {ADD_LABEL[meta.key] || "Add item"}
      </button>
    </div>
  );
}
