export const SECTION_META = [
  {
    key: "confirmed_requirements",
    title: "Confirmed Requirements",
    hint: "Only what the client actually stated, each backed by an exact quote.",
  },
  {
    key: "unclear_wording",
    title: "Unclear Wording",
    hint: "Subjective or ambiguous phrases, and the assumption hidden behind each one.",
  },
  {
    key: "missing_decisions",
    title: "Missing Decisions",
    hint: "Choices the client has not made that block scope, price and timeline.",
  },
  {
    key: "original_request",
    title: "Original Request",
    hint: "The client's message, preserved word for word.",
  },
  {
    key: "deliverables",
    title: "Deliverables Checklist",
    hint: "What has to be produced — and whether it was stated or assumed.",
  },
  {
    key: "questions",
    title: "Questions to Ask the Client",
    hint: "Send these before you quote or start any work.",
  },
];

const asText = (value) => (typeof value === "string" ? value.trim() : "");

const normalizeForMatch = (value) =>
  String(value ?? "")
    .toLowerCase()
    .replace(/[\u2018\u2019\u201c\u201d]/g, "'")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim();

// True only when the quote really appears in the client's message
// (ignoring case, spacing, dashes and quote style).
export function quoteMatchesRequest(quote, source) {
  const cleaned = normalizeForMatch(quote).replace(/^["'\u2026\s]+|["'\u2026\s]+$/g, "");
  if (!cleaned) return false;
  return normalizeForMatch(source).includes(cleaned);
}

const deliverableKey = (value) =>
  normalizeForMatch(value)
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// One checklist row per deliverable: drop blank rows and repeats, and let a
// confirmed row win over an assumed one that says the same thing.
function uniqueDeliverables(rows) {
  const seen = new Map();

  rows.forEach((row) => {
    const key = deliverableKey(row.item);
    if (!key) return;

    const existing = seen.get(key);
    if (!existing) {
      seen.set(key, row);
      return;
    }
    if (existing.status !== "confirmed" && row.status === "confirmed") {
      seen.set(key, { ...row, done: existing.done || row.done });
    }
  });

  return Array.from(seen.values());
}

export function normalizeBrief(raw) {
  const brief = raw && typeof raw === "object" ? raw : {};
  const rows = (value) =>
    Array.isArray(value) ? value.filter((row) => row && typeof row === "object") : [];

  return {
    title: asText(brief.title),
    original_request: typeof brief.original_request === "string" ? brief.original_request : "",
    confirmed_requirements: rows(brief.confirmed_requirements).map((row) => ({
      requirement: asText(row.requirement),
      evidence: asText(row.evidence),
    })),
    unclear_wording: rows(brief.unclear_wording).map((row) => ({
      phrase: asText(row.phrase),
      issue: asText(row.issue),
      assumption: asText(row.assumption),
    })),
    missing_decisions: rows(brief.missing_decisions).map((row) => ({
      decision: asText(row.decision),
      why_it_matters: asText(row.why_it_matters),
    })),
    deliverables: uniqueDeliverables(
      rows(brief.deliverables).map((row) => ({
        item: asText(row.item),
        status: row.status === "confirmed" ? "confirmed" : "assumed",
        done: Boolean(row.done),
      })),
    ),
    questions: rows(brief.questions).map((row) => ({
      question: asText(row.question),
      why: asText(row.why),
    })),
  };
}

export function formatGeneratedAt(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

export function sectionToText(key, brief) {
  const data = brief || {};

  if (key === "original_request") return data.original_request || "";

  const rows = Array.isArray(data[key]) ? data[key] : [];

  if (!rows.length) return "Nothing identified in the client's message.";

  switch (key) {
    case "confirmed_requirements":
      return rows
        .map(
          (row, i) =>
            `${i + 1}. ${row.requirement}${row.evidence ? `\n   Quote: "${row.evidence}"` : ""}`,
        )
        .join("\n");
    case "unclear_wording":
      return rows
        .map(
          (row, i) =>
            `${i + 1}. "${row.phrase}"\n   Issue: ${row.issue}\n   Assumption to confirm: ${row.assumption}`,
        )
        .join("\n");
    case "missing_decisions":
      return rows
        .map((row, i) => `${i + 1}. ${row.decision}\n   Why it matters: ${row.why_it_matters}`)
        .join("\n");
    case "deliverables": {
      const progress = deliverableProgress({ deliverables: rows });
      const lines = rows.map(
        (row, i) =>
          `${i + 1}. [${row.done ? "x" : " "}] ${row.item}${
            row.status === "assumed" ? " (assumed)" : ""
          }`,
      );
      return [
        `Completed ${progress.done} of ${progress.total} (${progress.percent}%)`,
        ...lines,
      ].join("\n");
    }
    case "questions":
      return rows.map((row, i) => `${i + 1}. ${row.question}\n   Why: ${row.why}`).join("\n");
    default:
      return "";
  }
}

export function fullBriefToText(draft) {
  const lines = [
    "BRIEFCRAFT AI — PROJECT BRIEF",
    deriveTitle(draft?.brief, draft?.request),
    `Generated: ${formatGeneratedAt(draft?.generated_at) || "—"}`,
    "",
  ];

  SECTION_META.forEach((meta, index) => {
    lines.push(`${index + 1}. ${meta.title.toUpperCase()}`);
    lines.push(sectionToText(meta.key, draft?.brief));
    lines.push("");
  });

  return lines.join("\n").trim();
}

// Checklist completion: how many deliverables are ticked, and the percentage shown to the user.
export function deliverableProgress(brief) {
  const rows = Array.isArray(brief?.deliverables) ? brief.deliverables : [];
  const total = rows.length;
  const done = rows.filter((row) => row && row.done).length;

  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
}

const TITLE_MAX = 70;
const LEADING_INSTRUCTION =
  /^(?:please\s+)?(?:build|create|make|design|develop|deliver|produce|set\s?up)\s+(?:me\s+)?(?:a|an|the)\s+/i;

function tidyTitle(value) {
  const trimmed = value.trim();
  const stripped = trimmed.replace(LEADING_INSTRUCTION, "").trim() || trimmed;
  return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}

// The brief's name in history. The analysis supplies it; older or edited briefs fall back
// to their first confirmed requirement, then to the opening words of the client's message.
export function deriveTitle(brief, request) {
  const stated = asText(brief?.title);
  if (stated) return tidyTitle(stated);

  const firstRequirement = Array.isArray(brief?.confirmed_requirements)
    ? asText(brief.confirmed_requirements[0]?.requirement)
    : "";
  const source = firstRequirement || asText(request) || asText(brief?.original_request);
  if (!source) return "Untitled brief";

  const words = source.replace(/\s+/g, " ").split(" ").slice(0, 9).join(" ");
  const clipped = words.length > TITLE_MAX ? `${words.slice(0, TITLE_MAX - 1).trimEnd()}…` : words;

  return tidyTitle(clipped.replace(/[.,;:!?]+$/, ""));
}
