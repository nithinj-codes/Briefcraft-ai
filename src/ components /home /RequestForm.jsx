import { useState } from "react";
import { AlertCircle, Loader2, Sparkles, Wand2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

export const SAMPLE_REQUEST = `Hi! We run a small bakery in Pune and we need a website. It should look modern and premium, kind of like the big brands. We want customers to see our menu, and maybe they can order online for pickup? Also we want to be on social media more, so something with Instagram. We also have a loyalty thing for regular customers that we'd like to show. Budget is flexible, but we need it soon — before Diwali. Our nephew said he can help with hosting. Let us know what you need from us.`;

export default function RequestForm({ onGenerate }) {
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const text = value.trim();

    if (!text) {
      setError("Paste your client's project request first — even a rough message works.");
      return;
    }
    if (text.length < 25) {
      setError("That is too short to analyse. Add a few more details from the client's message.");
      return;
    }

    setError("");
    setPending(true);
    try {
      await onGenerate(text);
    } catch (err) {
      setError(err?.message || "The analysis could not be completed. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-10 rounded-lg border border-border bg-card shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3 md:px-5">
        <label
          htmlFor="client-request"
          className="text-[13px] font-semibold tracking-tight text-foreground"
        >
          Client requirements
        </label>
        <span className="font-mono text-[12px] text-muted-foreground">
          {value.length.toLocaleString("en-US")} chars
        </span>
      </div>

      <div className="p-4 md:p-5">
        <Textarea
          id="client-request"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError("");
          }}
          disabled={pending}
          spellCheck={false}
          placeholder="Paste the client's message here. Example: “We need a website for our bakery with online ordering, maybe social media, budget flexible, need it soon.”"
          className="h-[220px] min-h-[220px] resize-y rounded-lg border-border bg-background px-3.5 py-3 font-mono text-[13px] leading-relaxed placeholder:text-muted-foreground/70 focus-visible:ring-1 focus-visible:ring-ring"
        />

        {error ? (
          <p className="mt-3 flex items-start gap-2 text-[13px] font-medium text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between md:px-5">
        <button
          type="button"
          onClick={() => {
            setValue(SAMPLE_REQUEST);
            setError("");
          }}
          disabled={pending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
        >
          <Wand2 className="h-4 w-4" />
          Try Sample Request
        </button>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analysing request…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate Project Brief
            </>
          )}
        </button>
      </div>
    </form>
  );
}
