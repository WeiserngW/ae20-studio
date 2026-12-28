// Cloudflare Pages Function: GET / POST /api/cloud-sync (delegates to shared backend-core.js)
import { buildCleanSyncRecord, sanitizeSyncProfile, stripSensitiveSyncFields } from "../_shared/backend-core.js";

export async function onRequestOptions() {
  return new Response(null, { status: 204 });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env.AE20_SYNC) {
    return Response.json({ exists: false, updatedAt: 0, data: null, note: "KV AE20_SYNC not bound yet" });
  }
  const url = new URL(request.url);
  const profile = sanitizeSyncProfile(url.searchParams.get("profile"));
  const raw = await env.AE20_SYNC.get(profile, "json");
  if (!raw) {
    return Response.json({ exists: false, profile, updatedAt: 0, data: null });
  }
  return Response.json({ exists: true, profile, ...raw, data: stripSensitiveSyncFields(raw.data) });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.AE20_SYNC) {
    return Response.json({ error: "กรุณาผูก KV Namespace ชื่อ AE20_SYNC ใน Cloudflare Pages -> Settings -> Bindings" }, { status: 503 });
  }
  let body;
  try {
    body = await request.json();
  } catch (_) {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const built = buildCleanSyncRecord(body);
  if (!built.ok) return Response.json({ error: built.error }, { status: 400 });

  await env.AE20_SYNC.put(built.profile, JSON.stringify(built.record));
  return Response.json({ ok: true, profile: built.profile, updatedAt: built.record.updatedAt });
}
