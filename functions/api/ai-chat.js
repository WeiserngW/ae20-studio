// Cloudflare Pages Function: POST /api/ai-chat (delegates to shared backend-core.js)
import { callDirectAiRest, parseAiChatRequest } from "../_shared/backend-core.js";

export async function onRequestOptions() {
  return new Response(null, { status: 204 });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  let rawBody;
  try {
    rawBody = await request.json();
  } catch (_) {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseAiChatRequest(rawBody);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: parsed.status });

  try {
    const geminiKey = (env.USER_GEMINI_API_KEY || env.GEMINI_API_KEY || "").trim();
    const claudeKey = (env.USER_ANTHROPIC_API_KEY || env.ANTHROPIC_API_KEY || "").trim();

    if (parsed.provider === "gemini" && !geminiKey) {
      return Response.json(
        { error: "ยังไม่ได้ตั้งค่า USER_GEMINI_API_KEY ใน Cloudflare Pages -> Settings -> Variables and Secrets" },
        { status: 500 }
      );
    }
    if (parsed.provider === "claude" && !claudeKey) {
      return Response.json(
        { error: "ยังไม่ได้ตั้งค่า USER_ANTHROPIC_API_KEY ใน Cloudflare Pages" },
        { status: 500 }
      );
    }

    return await callDirectAiRest({
      ...parsed,
      geminiKey,
      claudeKey,
      sourceLabel: "cloudflare-secret-key"
    });
  } catch (err) {
    return Response.json({ error: err?.message || "Cloudflare AI Server Error" }, { status: 500 });
  }
}
