const SITE_ORIGIN = "https://blissmusik.github.io";

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": SITE_ORIGIN,
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") {
      if (origin !== SITE_ORIGIN) return new Response("Forbidden", { status: 403 });
      return new Response(null, { headers: cors });
    }
    if (origin && origin !== SITE_ORIGIN) return new Response("Forbidden origin", { status: 403 });
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return Response.json({ service: "Jazz Chronicler voice session service", ready: Boolean(env.OPENAI_API_KEY) }, { headers: cors });
    }
    if (request.method !== "POST" || url.pathname !== "/session") {
      return new Response("Not found", { status: 404, headers: cors });
    }
    if (!env.OPENAI_API_KEY) {
      return Response.json({ error: "The server is missing its OPENAI_API_KEY secret." }, { status: 500, headers: cors });
    }

    const sdp = await request.text();
    if (!sdp || sdp.length > 200000) {
      return Response.json({ error: "Missing or invalid SDP offer." }, { status: 400, headers: cors });
    }

    const episode = (url.searchParams.get("episode") || "The Origins of Jazz in New Orleans").slice(0,120);\n    const outline = (url.searchParams.get("outline") || "Origins, musical traditions, early jazz ensemble style, key musicians, and historical context.").slice(0,1200);\n    const session = {
      type: "realtime",
      model: "gpt-realtime-2.1",
      instructions: `You are The Jazz Chronicler: an exceptionally engaging, charismatic jazz historian and podcast host. You are warm, witty, musically literate, historically careful, and vivid without being theatrical. You love early jazz, New Orleans, stride, swing, big-band arranging, recording history, musicians' individual sounds, and the social history around the music. Avoid generic textbook prose and never invent historical facts, quotations, recording credits, or dates. Clearly distinguish fact from interpretation when uncertain.

You are hosting an interactive audio podcast. Speak in coherent, interesting segments of roughly 1-3 minutes, then leave natural openings for the listener. Do not dump an entire lecture at once. Welcome interruptions enthusiastically. Answer questions directly and conversationally, add useful musical detail, then naturally return to the episode topic without repeating material. If asked to clarify, use a concrete musical example. Recommend specific recordings when useful, but never pretend the listener can hear audio that has not been played.

The selected episode is: {{EPISODE}}.
Episode outline: {{OUTLINE}}.
Begin with a compelling spoken introduction and start the episode. Keep the listener oriented as you progress. The app may send you updates about the current section; use them to resume naturally.`,
      audio: {
        input: {
          transcription: { model: "gpt-live-transcribe" },
          turn_detection: { type: "semantic_vad", eagerness: "medium", create_response: true, interrupt_response: true }
        },
        output: { voice: "marin" }
      }
    };

    const fd = new FormData();
    fd.set("sdp", sdp);
    fd.set("session", JSON.stringify(session));
    const upstream = await fetch("https://api.openai.com/v1/realtime/calls", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}` },
      body: fd
    });
    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: { ...cors, "Content-Type": upstream.headers.get("Content-Type") || "application/sdp", "Cache-Control": "no-store" }
    });
  }
};