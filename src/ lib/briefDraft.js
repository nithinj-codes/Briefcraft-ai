import { normalizeBrief } from "@/lib/briefSections";

const STORAGE_KEY = "briefcraft.draft.v1";

export function saveDraft(draft) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // storage unavailable — the brief still lives in memory for this view
  }
}

export function loadDraft() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.brief) return null;
    return {
      request: typeof parsed.request === "string" ? parsed.request : "",
      generated_at: parsed.generated_at || "",
      brief: normalizeBrief(parsed.brief),
    };
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // nothing to clear
  }
}
