import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { SECTION_META, deriveTitle, formatGeneratedAt, fullBriefToText } from "@/lib/briefSections";
import { clearDraft, loadDraft } from "@/lib/briefDraft";
import { downloadBriefPdf } from "@/lib/briefPdf";
import { generateBrief, getBrief, updateBrief } from "@/lib/server-fns";
import { getDeviceToken } from "@/lib/briefHistory";
import BriefSection from "@/components/brief/BriefSection";
import BriefSidebar from "@/components/brief/BriefSidebar";
import BriefMobileBar from "@/components/brief/BriefMobileBar";
import CopyFallbackDialog from "@/components/brief/CopyFallbackDialog";
import useCopy from "@/lib/useCopy";

export const Route = createFileRoute("/brief")({
  ssr: false,
  validateSearch: (search) => {
    const next = {};
    if (typeof search.id === "string" && search.id) next.id = search.id;
    if (search.edit === true || search.edit === "1" || search.edit === 1) next.edit = true;
    return next;
  },
  head: () => ({
    meta: [
      { title: "Your Project Brief — BriefCraft AI" },
      {
        name: "description",
        content:
          "A structured project brief: confirmed requirements, unclear wording, missing decisions, the original request, deliverables and client questions.",
      },
    ],
  }),
  component: BriefPage,
});

function SaveIndicator({ state }) {
  if (state === "saving") {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-muted-foreground">
        <Loader2 className="h-3 w-3 animate-spin" />
        Saving…
      </span>
    );
  }

  if (state === "saved") {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-emerald-700">
        <Check className="h-3 w-3" strokeWidth={3} />
        Saved to history
      </span>
    );
  }

  if (state === "error") {
    return <span className="font-mono text-[12px] text-destructive">Not saved — try again</span>;
  }

  return null;
}

function BriefPage() {
  const { id, edit } = Route.useSearch();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");
  const [record, setRecord] = useState(null);
  const [saveState, setSaveState] = useState("idle");
  const [regenerating, setRegenerating] = useState(false);
  const dirty = useRef(false);
  const { copy, fallbackText, clearFallback } = useCopy();

  useEffect(() => {
    let alive = true;
    setStatus("loading");

    (async () => {
      if (id) {
        const token = getDeviceToken();
        if (!token) {
          if (alive) setStatus("missing");
          return;
        }

        try {
          const res = await getBrief({ data: { token, id } });
          if (!alive) return;
          if (res?.ok && res.record) {
            setRecord(res.record);
            setStatus("ready");
          } else {
            setRecord(null);
            setStatus("missing");
          }
        } catch {
          if (alive) setStatus("missing");
        }
        return;
      }

      const draft = loadDraft();
      if (!alive) return;

      if (draft) {
        setRecord({
          id: null,
          title: deriveTitle(draft.brief, draft.request),
          request: draft.request,
          brief: draft.brief,
          generated_at: draft.generated_at,
        });
        setStatus("ready");
      } else {
        setRecord(null);
        setStatus("missing");
      }
    })();

    return () => {
      alive = false;
    };
  }, [id]);

  // Every edit and every checklist tick is written back to the saved brief, so a refresh
  // restores exactly what the user last saw.
  useEffect(() => {
    if (status !== "ready" || !record?.id || !dirty.current) return;

    setSaveState("saving");
    const timer = setTimeout(async () => {
      try {
        const res = await updateBrief({
          data: {
            token: getDeviceToken(),
            id: record.id,
            title: record.title || deriveTitle(record.brief, record.request),
            brief_json: JSON.stringify(record.brief),
          },
        });
        setSaveState(res?.ok ? "saved" : "error");
      } catch {
        setSaveState("error");
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [record, status]);

  const updateSection = useCallback((key, value) => {
    dirty.current = true;
    setRecord((previous) => {
      if (!previous) return previous;
      return { ...previous, brief: { ...previous.brief, [key]: value } };
    });
  }, []);

  async function handleCopyAll() {
    if (!record) return;
    const ok = await copy(fullBriefToText(record));
    if (ok) toast.success("Full brief copied");
  }

  function handleDownload() {
    if (!record) return;
    downloadBriefPdf(record);
    toast.success("Brief downloaded");
  }

  async function handleRegenerate() {
    if (!record || regenerating) return;
    setRegenerating(true);

    try {
      const edited = (record.brief.original_request || "").trim();
      const request = edited.length >= 25 ? edited : record.request;
      const result = await generateBrief({ data: { request } });
      if (!result?.ok) throw new Error(result?.error || "The analysis could not be completed.");

      dirty.current = true;
      setRecord((previous) => ({
        ...previous,
        title: result.brief.title || previous.title,
        brief: result.brief,
        generated_at: result.generated_at,
      }));
      toast.success("Analysis regenerated");
    } catch (error) {
      toast.error(error?.message || "The analysis could not be regenerated. Please try again.");
    } finally {
      setRegenerating(false);
    }
  }

  function handleNewRequest() {
    clearDraft();
    navigate({ to: "/" });
  }

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
        <div className="h-6 w-40 animate-pulse rounded bg-secondary" />
        <div className="mt-4 h-10 w-2/3 animate-pulse rounded bg-secondary" />
        <div className="mt-8 space-y-3">
          {[0, 1, 2].map((row) => (
            <div key={row} className="h-28 animate-pulse rounded-lg border border-border bg-card" />
          ))}
        </div>
      </div>
    );
  }

  if (status === "missing" || !record) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-20 md:px-6">
        <div className="rounded-lg border border-border bg-card p-8 text-center shadow-sm">
          <h1 className="text-[1.5rem] font-semibold tracking-tight text-foreground">
            No brief to show yet
          </h1>
          <p className="mx-auto mt-2 max-w-[420px] text-[14px] leading-relaxed text-muted-foreground">
            This brief is not in this browser&apos;s history. Paste a client request on the home
            page and BriefCraft AI will build a structured brief from it.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-2 sm:flex-row">
            <Link
              to="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <ArrowLeft className="h-4 w-4" />
              Start a new request
            </Link>
            <Link
              to="/history"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              My Brief History
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const title = record.title || deriveTitle(record.brief, record.request);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-8 md:px-6 md:pb-20 md:pt-10">
      <div className="mb-6 md:mb-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            to="/history"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All briefs
          </Link>
          {record.id ? (
            <SaveIndicator state={saveState} />
          ) : (
            <span className="font-mono text-[12px] text-muted-foreground">
              Not saved to history
            </span>
          )}
        </div>

        <p className="mt-4 font-mono text-[12px] uppercase tracking-[0.18em] text-primary">
          Project brief
        </p>
        <h1 className="mt-2 text-[clamp(1.6rem,3.5vw,2.35rem)] font-bold leading-tight tracking-[-0.02em] text-foreground">
          {title}
        </h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          Generated {formatGeneratedAt(record.generated_at) || "just now"} ·{" "}
          {(record.request || "").length.toLocaleString("en-US")} characters of client input
        </p>
      </div>

      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 md:hidden">
        {SECTION_META.map((meta) => (
          <a
            key={meta.key}
            href={`#${meta.key}`}
            className="shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-[12px] text-muted-foreground"
          >
            {meta.title}
          </a>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-[280px_minmax(0,1fr)]">
        <BriefSidebar
          onCopyAll={handleCopyAll}
          onDownload={handleDownload}
          onRegenerate={handleRegenerate}
          onNewRequest={handleNewRequest}
          regenerating={regenerating}
        />

        <div className="space-y-4">
          {SECTION_META.map((meta, index) => (
            <BriefSection
              key={meta.key}
              meta={meta}
              index={index}
              brief={record.brief}
              onUpdate={updateSection}
              startEditing={Boolean(edit)}
            />
          ))}
        </div>
      </div>

      <BriefMobileBar
        onCopyAll={handleCopyAll}
        onDownload={handleDownload}
        onRegenerate={handleRegenerate}
        onNewRequest={handleNewRequest}
        regenerating={regenerating}
      />

      <CopyFallbackDialog text={fallbackText} onClose={clearFallback} />
    </div>
  );
}
