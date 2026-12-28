// Shared Backend Core (Single Source of Truth for both Netlify Functions & Cloudflare Pages Functions)
// Pure Web-Standard JS (fetch / Response / URL) — zero Node-only APIs

const FORBIDDEN_SYNC_KEYS = new Set([
  "aiConfig",
  "ae20_u05_ai_config_v1",
  "geminiKey",
  "claudeKey",
  "apiKey",
  "USER_GEMINI_API_KEY",
  "GEMINI_API_KEY",
  "USER_ANTHROPIC_API_KEY",
  "ANTHROPIC_API_KEY"
]);

export function sanitizeSyncProfile(raw) {
  const clean = String(raw || "weiserng-ae20")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 40);
  return clean || "weiserng-ae20";
}

export function stripSensitiveSyncFields(input) {
  if (!input || typeof input !== "object") return input;
  if (Array.isArray(input)) return input.map(stripSensitiveSyncFields);
  const out = {};
  for (const [k, v] of Object.entries(input)) {
    if (FORBIDDEN_SYNC_KEYS.has(k) || /apikey|secret|token/i.test(k)) continue;
    if (typeof v === "string" && /(AIzaSy[A-Za-z0-9_-]{25,}|sk-ant-[A-Za-z0-9_-]{20,})/.test(v)) continue;
    out[k] = (v && typeof v === "object") ? stripSensitiveSyncFields(v) : v;
  }
  return out;
}

export function buildCleanSyncRecord(body) {
  if (!body || !body.data || typeof body.data !== "object" || Array.isArray(body.data)) {
    return { ok: false, error: "Missing sync data" };
  }
  return {
    ok: true,
    profile: sanitizeSyncProfile(body.profile),
    record: {
      updatedAt: Number(body.updatedAt) || Date.now(),
      device: String(body.device || "web").slice(0, 40),
      data: stripSensitiveSyncFields(body.data)
    }
  };
}

export function parseAiChatRequest(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid JSON body", status: 400 };
  }
  const provider = body.provider === "claude" ? "claude" : "gemini";
  const model = typeof body.model === "string" && body.model.trim()
    ? body.model.trim()
    : (provider === "claude" ? "claude-sonnet-5-5" : "gemini-3.5-flash-lite");
  const systemPrompt = typeof body.systemPrompt === "string" ? body.systemPrompt : "";
  const userMessage = typeof body.userMessage === "string" ? body.userMessage : "";
  const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
  const previousInteractionId = typeof body.previousInteractionId === "string" ? body.previousInteractionId : null;

  if (!userMessage.trim()) {
    return { ok: false, error: "Missing userMessage", status: 400 };
  }
  return { ok: true, provider, model, systemPrompt, userMessage, history, previousInteractionId };
}

export async function callDirectAiRest({ provider, model, systemPrompt, userMessage, history, previousInteractionId, geminiKey, claudeKey, sourceLabel }) {
  if (provider === "gemini") {
    const callInteractions = async (targetModel, usePrev) => {
      const payload = {
        model: targetModel,
        system_instruction: systemPrompt,
        input: userMessage,
        generation_config: { max_output_tokens: 4096 }
      };
      if (usePrev && previousInteractionId && targetModel === model) {
        payload.previous_interaction_id = previousInteractionId;
      }
      const res = await fetch("https://generativelanguage.googleapis.com/v1/interactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiKey
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      return { ok: res.ok, status: res.status, data };
    };

    let usedModel = model;
    let result = await callInteractions(model, true);
    if (!result.ok && previousInteractionId && (result.status === 400 || result.status === 404)) {
      result = await callInteractions(model, false);
    }
    if (!result.ok && model !== "gemini-3.5-flash-lite" && (result.status === 403 || result.status === 404)) {
      usedModel = "gemini-3.5-flash-lite";
      result = await callInteractions("gemini-3.5-flash-lite", false);
    }
    if (!result.ok) {
      return Response.json(
        { error: result.data?.error?.message || `Gemini API Error (${result.status})` },
        { status: result.status }
      );
    }

    const data = result.data;
    let text = "";
    if (Array.isArray(data?.steps)) {
      for (let i = data.steps.length - 1; i >= 0; i--) {
        if (data.steps[i]?.type === "model_output") {
          text = (data.steps[i].content || [])
            .filter((c) => c.type === "text" && c.text)
            .map((c) => c.text)
            .join("");
          if (text) break;
        }
      }
    }
    if (!text && typeof data?.output_text === "string") text = data.output_text;
    if (!text) return Response.json({ error: "ไม่ได้รับข้อความตอบกลับจาก Gemini" }, { status: 500 });

    return Response.json({
      text,
      interactionId: data?.id || null,
      modelUsed: usedModel,
      source: sourceLabel
    });
  }

  // Anthropic Claude REST API
  const messages = history.map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.text || "")
  }));
  messages.push({ role: "user", content: userMessage });

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": claudeKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model,
      max_tokens: 1800,
      system: systemPrompt,
      messages
    })
  });
  const data = await res.json();
  if (!res.ok) {
    return Response.json({ error: data?.error?.message || `Claude API Error (${res.status})` }, { status: res.status });
  }
  const text = (data?.content || []).map((c) => (c.type === "text" ? c.text : "")).join("");
  return Response.json({ text, interactionId: null, source: sourceLabel });
}
