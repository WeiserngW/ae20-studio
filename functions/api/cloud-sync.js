// Cloudflare Pages Function: GET / POST /api/cloud-sync
// Bind a free Cloudflare KV Namespace named "AE20_SYNC" in Pages -> Settings -> Bindings

function sanitizeProfile(raw) {
  const clean = String(raw || "weiserng-ae20")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 40);
  return clean || "weiserng-ae20";
}

export async function onRequestOptions() {
  return new Response(null, { status: 204 });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env.AE20_SYNC) {
    return Response.json({ exists: false, updatedAt: 0, data: null, note: "KV AE20_SYNC not bound yet" });
  }
  const url = new URL(request.url);
  const profile = sanitizeProfile(url.searchParams.get("profile"));
  const raw = await env.AE20_SYNC.get(profile, "json");
  if (!raw) {
    return Response.json({ exists: false, profile, updatedAt: 0, data: null });
  }
  return Response.json({ exists: true, profile, ...raw });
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
  const profile = sanitizeProfile(body?.profile);
  if (!body || !body.data || typeof body.data !== "object") {
    return Response.json({ error: "Missing sync data" }, { status: 400 });
  }
  const record = {
    updatedAt: Number(body.updatedAt) || Date.now(),
    device: String(body.device || "web").slice(0, 40),
    data: body.data
  };
  await env.AE20_SYNC.put(profile, JSON.stringify(record));
  return Response.json({ ok: true, profile, updatedAt: record.updatedAt });
}
