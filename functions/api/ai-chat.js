// Cloudflare Pages Function: POST /api/ai-chat
// Uses native Web fetch (zero npm dependencies, instant edge startup)
// Set secret env var USER_GEMINI_API_KEY (or GEMINI_API_KEY) in Cloudflare Pages -> Settings -> Variables and Secrets

export async function onRequestOptions() {
  return new Response(null, { status: 204 });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch (_) {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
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
    return Response.json({ error: "Missing userMessage" }, { status: 400 });
  }

  try {
    if (provider === "gemini") {
      const apiKey = (env.USER_GEMINI_API_KEY || env.GEMINI_API_KEY || "").trim();
      if (!apiKey) {
        return Response.json(
          { error: "ยังไม่ได้ตั้งค่า USER_GEMINI_API_KEY ใน Cloudflare Pages -> Settings -> Variables and Secrets" },
          { status: 500 }
        );
      }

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
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        return { ok: res.ok, status: res.status, data };
      };

      let result = await callInteractions(model, true);
      if (!result.ok && previousInteractionId && (result.status === 400 || result.status === 404)) {
        result = await callInteractions(model, false);
      }
      if (!result.ok && model !== "gemini-3.5-flash-lite" && (result.status === 403 || result.status === 404)) {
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
        source: "cloudflare-secret-key"
      });
    }

    // Anthropic Claude
    const claudeKey = (env.USER_ANTHROPIC_API_KEY || env.ANTHROPIC_API_KEY || "").trim();
    if (!claudeKey) {
      return Response.json(
        { error: "ยังไม่ได้ตั้งค่า USER_ANTHROPIC_API_KEY ใน Cloudflare Pages" },
        { status: 500 }
      );
    }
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
    return Response.json({ text, interactionId: null, source: "cloudflare-secret-key" });
  } catch (err) {
    return Response.json({ error: err?.message || "Cloudflare AI Server Error" }, { status: 500 });
  }
}
