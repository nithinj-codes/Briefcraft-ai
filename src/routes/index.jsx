import { createFileRoute, useNavigate } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import RequestForm from "@/components/home/RequestForm";
import { clearDraft, saveDraft } from "@/lib/briefDraft";
import { deriveTitle } from "@/lib/briefSections";
import { getDeviceToken } from "@/lib/briefHistory";
import { generateBrief, saveBrief } from "@/lib/server-fns";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BriefCraft AI — Turn Unclear Ideas Into Clear Project Plans" },
      {
        name: "description",
        content:
          "Paste a vague client request and get a structured project brief: confirmed requirements, unclear wording, missing decisions, deliverables and clarification questions.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();

  async function handleGenerate(request) {
    const result = await generateBrief({ data: { request } });
    if (!result?.ok) {
      throw new Error(result?.error || "The analysis could not be completed. Please try again.");
    }
    const brief = result.brief;
    const title = deriveTitle(brief, request);

    // Keep a copy for this tab, then save the brief to history.
    saveDraft({ request, brief, generated_at: result.generated_at });

    let id = null;
    const token = getDeviceToken();
    if (token) {
      try {
        const saved = await saveBrief({
          data: { token, title, request, brief_json: JSON.stringify(brief) },
        });
        if (saved?.ok) id = saved.id;
      } catch {
        // History is unavailable right now — the brief still opens from this tab.
      }
    }

    if (id) {
      clearDraft();
      navigate({ to: "/brief", search: { id } });
      return;
    }

    navigate({ to: "/brief" });
  }

  return (
    <div className="mx-auto max-w-[900px] px-4 pb-20 pt-12 md:px-6">
      <Hero />
      <RequestForm onGenerate={handleGenerate} />
      <p className="mt-5 text-[13px] leading-relaxed text-muted-foreground">
        Every brief includes six sections: Confirmed Requirements, Unclear Wording, Missing Decisions,
        Original Request, Deliverables Checklist, and Questions to Ask the Client. Tuned for websites
        and web apps, mobile apps, business software and online stores.
      </p>
    </div>
  );
}
