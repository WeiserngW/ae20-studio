// Netlify Function: POST /api/ai-chat (shares core logic with functions/_shared/backend-core.js + Netlify AI Gateway fallback)
import { GoogleGenAI } from "@google/genai";
import Anthropic from "@anthropic-ai/sdk";
import { callDirectAiRest, parseAiChatRequest } from "../../functions/_shared/backend-core.js";

export default async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204 });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405 });

  let rawBody;
  try {
    rawBody = await req.json();
  } catch (_) {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseAiChatRequest(rawBody);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: parsed.status });

  try {
    const userGeminiKey = (globalThis.Netlify?.env?.get("USER_GEMINI_API_KEY") || process.env.USER_GEMINI_API_KEY || "").trim();
    const userClaudeKey = (globalThis.Netlify?.env?.get("USER_ANTHROPIC_API_KEY") || process.env.USER_ANTHROPIC_API_KEY || "").trim();

    // Priority 1: Explicit USER_*_API_KEY -> Direct REST call via shared core (zero Netlify AI Gateway credit usage!)
    if ((parsed.provider === "gemini" && userGeminiKey) || (parsed.provider === "claude" && userClaudeKey)) {
      return await callDirectAiRest({
        ...parsed,
        geminiKey: userGeminiKey,
        claudeKey: userClaudeKey,
        sourceLabel: "netlify-secret-key"
      });
    }

    // Priority 2: Netlify AI Gateway auto-injected SDK credentials
    if (parsed.provider === "gemini") {
      const ai = new GoogleGenAI({});
      const contents = parsed.history.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.text || "") }]
      }));
      contents.push({ role: "user", parts: [{ text: parsed.userMessage }] });

      const resp = await ai.models.generateContent({
        model: parsed.model,
        contents,
        config: { systemInstruction: parsed.systemPrompt, maxOutputTokens: 4096 }
      });
      const text = resp.text || resp?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      if (!text) throw new Error("ไม่ได้รับข้อความตอบกลับจาก Gemini");
      return Response.json({ text, interactionId: null, source: "netlify-ai-gateway" });
    }

    const anthropic = new Anthropic();
    const messages = parsed.history.map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.text || "")
    }));
    messages.push({ role: "user", content: parsed.userMessage });
    const msg = await anthropic.messages.create({
      model: parsed.model,
      max_tokens: 1600,
      system: parsed.systemPrompt,
      messages
    });
    const text = (msg.content || []).map((c) => (c.type === "text" ? c.text : "")).join("");
    return Response.json({ text: text || "ไม่ได้รับข้อความตอบกลับจาก Claude", interactionId: null, source: "netlify-ai-gateway" });
  } catch (err) {
    return Response.json(
      { error: err?.message || "Server AI error" },
      { status: err?.status && Number.isInteger(err.status) ? err.status : 500 }
    );
  }
};

export const config = { path: "/api/ai-chat" };
