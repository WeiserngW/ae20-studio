import { getStore } from "@netlify/blobs";

function sanitizeProfile(raw) {
  const clean = String(raw || "weiserng-ae20")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 40);
  return clean || "weiserng-ae20";
}

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  const store = getStore("ae20-cloud-sync");
  const url = new URL(req.url);

  try {
    if (req.method === "GET") {
      const profile = sanitizeProfile(url.searchParams.get("profile"));
      const data = await store.get(profile, { type: "json" });
      if (!data) {
        return Response.json({ exists: false, profile, updatedAt: 0, data: null });
      }
      return Response.json({ exists: true, profile, ...data });
    }

    if (req.method === "POST") {
      const body = await req.json();
      const profile = sanitizeProfile(body?.profile);
      if (!body || !body.data || typeof body.data !== "object") {
        return Response.json({ error: "Missing sync data" }, { status: 400 });
      }
      const record = {
        updatedAt: Number(body.updatedAt) || Date.now(),
        device: String(body.device || "web").slice(0, 40),
        data: body.data
      };
      await store.setJSON(profile, record);
      return Response.json({ ok: true, profile, updatedAt: record.updatedAt });
    }

    return Response.json({ error: "Method not allowed" }, { status: 405 });
  } catch (err) {
    return Response.json({ error: err?.message || "Cloud Sync error" }, { status: 500 });
  }
};

export const config = {
  path: "/api/cloud-sync"
};
