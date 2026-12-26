const ALLOWED_ORIGIN = "https://espoiretjoie001-dot.github.io";

function corsHeaders(origin) {
  const allowed = origin === ALLOWED_ORIGIN ? origin : "null";
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (origin && origin !== ALLOWED_ORIGIN) {
      return json({ error: "Origin not allowed." }, 403, origin);
    }
    if (request.method !== "GET" || url.pathname !== "/search") {
      return json({ error: "Not found." }, 404, origin);
    }

    const q = (url.searchParams.get("q") || "").trim();
    if (q.length < 2 || q.length > 120) {
      return json({ error: "Search query must be between 2 and 120 characters." }, 400, origin);
    }
    if (!env.YOUTUBE_API_KEY) {
      return json({ error: "Search service is not configured." }, 500, origin);
    }

    const api = new URL("https://www.googleapis.com/youtube/v3/search");
    api.search = new URLSearchParams({
      part: "snippet",
      type: "video",
      maxResults: "12",
      safeSearch: "moderate",
      q,
      key: env.YOUTUBE_API_KEY
    });

    try {
      const upstream = await fetch(api.toString(), { headers: { "Accept": "application/json" } });
      const payload = await upstream.json();
      if (!upstream.ok) {
        const message = payload?.error?.message || "YouTube search request failed.";
        return json({ error: message }, upstream.status, origin);
      }
      const items = (payload.items || []).map(item => ({
        id: { videoId: item.id?.videoId || "" },
        snippet: {
          title: item.snippet?.title || "",
          channelTitle: item.snippet?.channelTitle || "",
          thumbnails: item.snippet?.thumbnails || {}
        }
      })).filter(item => item.id.videoId);
      return json({ items }, 200, origin);
    } catch {
      return json({ error: "Could not reach YouTube. Please try again." }, 502, origin);
    }
  }
};
