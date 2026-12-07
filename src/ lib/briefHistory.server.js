import { normalizeBrief } from "@/lib/briefSections";

const TOKEN_PATTERN = /^[a-f0-9]{64}$/;
const MAX_BRIEF_JSON = 120000;

// A visitor's device key is the only thing that opens their history. It is generated in the
// browser, sent over HTTPS and stored here only as a SHA-256 hash, so a copy of the database
// cannot be used to read anyone's briefs. Every query is scoped by that hash, so a record id
// on its own never returns another visitor's brief.
async function ownerKeyFromToken(token) {
  if (!TOKEN_PATTERN.test(String(token || ""))) return null;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function parseBrief(briefJson) {
  if (typeof briefJson !== "string" || briefJson.length > MAX_BRIEF_JSON) return null;
  try {
    const parsed = JSON.parse(briefJson);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return normalizeBrief(parsed);
  } catch {
    return null;
  }
}

function toClient(record) {
  return {
    id: record.id,
    title: record.title || "",
    request: record.request || "",
    brief: normalizeBrief(record.brief),
    generated_at: record.generated_at || record.created_date || "",
    created_date: record.created_date || record.generated_at || "",
  };
}

const MISSING_KEY = "This browser's history key is unavailable. Reload the page and try again.";

export async function createBriefRecord(base44, token, { title, request, briefJson }) {
  const ownerKey = await ownerKeyFromToken(token);
  if (!ownerKey) return { ok: false, error: MISSING_KEY };

  const brief = parseBrief(briefJson);
  if (!brief) return { ok: false, error: "This brief could not be saved." };

  const record = await base44.entities.Brief.create({
    owner_key: ownerKey,
    title: String(title || brief.title || "Untitled brief").slice(0, 160),
    request: String(request || brief.original_request || "").slice(0, 12000),
    brief,
    generated_at: new Date().toISOString(),
  });

  return { ok: true, id: record.id };
}

export async function listBriefRecords(base44, token) {
  const ownerKey = await ownerKeyFromToken(token);
  if (!ownerKey) return { ok: false, items: [], error: MISSING_KEY };

  const page = await base44.entities.Brief.filter(
    { owner_key: ownerKey },
    { sort: "-created_date", limit: 100 },
  );

  return { ok: true, items: (page?.items || []).map(toClient) };
}

export async function getBriefRecord(base44, token, id) {
  const ownerKey = await ownerKeyFromToken(token);
  if (!ownerKey) return { ok: false, record: null, error: MISSING_KEY };

  const page = await base44.entities.Brief.filter({ id, owner_key: ownerKey }, { limit: 1 });
  const record = (page?.items || [])[0];

  return { ok: true, record: record ? toClient(record) : null };
}

export async function updateBriefRecord(base44, token, id, { title, briefJson }) {
  const ownerKey = await ownerKeyFromToken(token);
  if (!ownerKey) return { ok: false, error: MISSING_KEY };

  const page = await base44.entities.Brief.filter({ id, owner_key: ownerKey }, { limit: 1 });
  const existing = (page?.items || [])[0];
  if (!existing) return { ok: false, error: "That brief is no longer in your history." };

  const brief = parseBrief(briefJson);
  if (!brief) return { ok: false, error: "This brief could not be saved." };

  await base44.entities.Brief.update(id, {
    brief,
    title: String(title || brief.title || existing.title || "Untitled brief").slice(0, 160),
  });

  return { ok: true };
}

export async function deleteBriefRecord(base44, token, id) {
  const ownerKey = await ownerKeyFromToken(token);
  if (!ownerKey) return { ok: false, error: MISSING_KEY };

  const page = await base44.entities.Brief.filter({ id, owner_key: ownerKey }, { limit: 1 });
  if (!(page?.items || [])[0]) return { ok: false, error: "That brief is no longer in your history." };

  await base44.entities.Brief.delete(id);

  return { ok: true };
}
