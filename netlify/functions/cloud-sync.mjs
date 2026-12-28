// Netlify Function: GET / POST /api/cloud-sync (shares validation/sanitization with functions/_shared/backend-core.js)
import { getStore } from "@netlify/blobs";
import { buildCleanSyncRecord, sanitizeSyncProfile, stripSensitiveSyncFields } from "../../functions/_shared/backend-core.js";

export default async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204 });

  const store = getStore("ae20-cloud-sync");
  const url = new URL(req.url);

  try {
    if (req.method === "GET") {
      const profile = sanitizeSyncProfile(url.searchParams.get("profile"));
      const data = await store.get(profile, { type: "json" });
      if (!data) return Response.json({ exists: false, profile, updatedAt: 0, data: null });
      return Response.json({ exists: true, profile, ...data, data: stripSensitiveSyncFields(data.data) });
    }

    if (req.method === "POST") {
      const body = await req.json();
      const built = buildCleanSyncRecord(body);
      if (!built.ok) return Response.json({ error: built.error }, { status: 400 });
      await store.setJSON(built.profile, built.record);
      return Response.json({ ok: true, profile: built.profile, updatedAt: built.record.updatedAt });
    }

    return Response.json({ error: "Method not allowed" }, { status: 405 });
  } catch (err) {
    return Response.json({ error: err?.message || "Cloud Sync error" }, { status: 500 });
  }
};

export const config = { path: "/api/cloud-sync" };
