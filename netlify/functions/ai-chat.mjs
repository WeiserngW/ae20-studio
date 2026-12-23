import { GoogleGenAI } from "@google/genai";
import Anthropic from "@anthropic-ai/sdk";

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  let body;
  try {
    body = await req.json();
  } catch (_) {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const provider = body.provider === "claude" ? "claude" : "gemini";
  const model = typeof body.model === "string" && body.model.trim()
    ? body.model.trim()
    : (provider === "claude" ? "claude-sonnet-5-5" : "gemini-4-hydrogen");
  const systemPrompt = typeof body.systemPrompt === "string" ? body.systemPrompt : "";
  const userMessage = typeof body.userMessage === "string" ? body.userMessage : "";
  const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
  const previousInteractionId = typeof body.previousInteractionId === "string" ? body.previousInteractionId : null;

  if (!userMessage.trim()) {
    return Response.json({ error: "Missing userMessage" }, { status: 400 });
  }

  try {
    if (provider === "gemini") {
      // Priority 1: User's own explicit secret env var on Netlify (USER_GEMINI_API_KEY -> Direct Google API, bypasses Netlify AI Gateway!)
      // Priority 2: Netlify AI Gateway auto-injected credentials (new GoogleGenAI({}) -> models.generateContent)
      const userKey = (globalThis.Netlify?.env?.get("USER_GEMINI_API_KEY") || process.env.USER_GEMINI_API_KEY || "").trim();
      const ai = userKey
        ? new GoogleGenAI({ apiKey: userKey, httpOptions: { baseUrl: "https://generativelanguage.googleapis.com" } })
        : new GoogleGenAI({});
      const authSource = userKey ? "netlify-secret-key" : "netlify-ai-gateway";

      if (userKey) {
        // Direct Google Gemini Interactions API (v1 stable, stateful multi-turn)
        // Auto-fallback to gemini-3.5-flash-lite if a Free Tier key lacks access to a paid model
        const runDirect = async (targetModel) => {
          const params = {
            model: targetModel,
            input: userMessage,
            system_instruction: systemPrompt,
            generation_config: { max_output_tokens: 4096 }
          };
          if (previousInteractionId && targetModel === model) {
            params.previous_interaction_id = previousInteractionId;
          }
          const interaction = await ai.interactions.create(params);
          return { text: interaction.output_text || "", id: interaction.id || null };
        };

        try {
          const res1 = await runDirect(model);
          if (!res1.text) throw new Error("Empty response from Gemini Interactions API");
          return Response.json({ text: res1.text, interactionId: res1.id, source: authSource, modelUsed: model });
        } catch (directErr) {
          if (model !== "gemini-3.5-flash-lite" && (directErr?.status === 403 || directErr?.status === 404 || /not available|permission|403|404/i.test(String(directErr?.message || "")))) {
            const res2 = await runDirect("gemini-3.5-flash-lite");
            if (!res2.text) throw directErr;
            return Response.json({ text: res2.text, interactionId: res2.id, source: authSource, modelUsed: "gemini-3.5-flash-lite" });
          }
          throw directErr;
        }
      }

      // Netlify AI Gateway: call models.generateContent directly (Gateway routes generateContent, not /interactions)
      const contents = history.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.text || "") }]
      }));
      contents.push({ role: "user", parts: [{ text: userMessage }] });

      const resp = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: systemPrompt,
          maxOutputTokens: 4096
        }
      });
      const text =
        resp.text ||
        resp?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") ||
        "";
      if (!text) {
        throw new Error("ไม่ได้รับข้อความตอบกลับจาก Gemini (ลองพิมพ์คำสั่งใหม่อีกครั้ง)");
      }
      return Response.json({
        text,
        interactionId: null,
        source: authSource
      });
    }

    // Anthropic Claude: User's own USER_ANTHROPIC_API_KEY OR Netlify AI Gateway (no args)
    const userClaudeKey = process.env.USER_ANTHROPIC_API_KEY;
    const anthropic = userClaudeKey ? new Anthropic({ apiKey: userClaudeKey }) : new Anthropic();
    const authSource = userClaudeKey ? "netlify-secret-key" : "netlify-ai-gateway";

    const messages = history.map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.text || "")
    }));
    messages.push({ role: "user", content: userMessage });

    const msg = await anthropic.messages.create({
      model,
      max_tokens: 1600,
      system: systemPrompt,
      messages
    });
    const text = (msg.content || []).map((c) => (c.type === "text" ? c.text : "")).join("");
    return Response.json({
      text: text || "ไม่ได้รับข้อความตอบกลับจาก Claude",
      interactionId: null,
      source: authSource
    });
  } catch (err) {
    return Response.json(
      { error: err?.message || "Server AI error" },
      { status: err?.status && Number.isInteger(err.status) ? err.status : 500 }
    );
  }
};

export const config = {
  path: "/api/ai-chat"
};
