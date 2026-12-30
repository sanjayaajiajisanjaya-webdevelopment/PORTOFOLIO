/* ==========================================================================
   Vercel Serverless Proxy — Epidemic Sound API
   Keeps your EPIDEMIC_SOUND_API_KEY safely on the server (never exposed in JS).
   Set EPIDEMIC_SOUND_API_KEY in Vercel Project Settings -> Environment Variables.
   ========================================================================== */

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();

  const apiKey = process.env.EPIDEMIC_SOUND_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      ok: false,
      configured: false,
      message: "EPIDEMIC_SOUND_API_KEY belum dipasang di Vercel Environment Variables.",
      tracks: [],
    });
  }

  const q = String(req.query.q || "lofi").trim().slice(0, 80);
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 12));

  try {
    const baseUrl = process.env.EPIDEMIC_SOUND_API_BASE || "https://partner-content-api.epidemicsound.com/v0";
    const upstream = await fetch(
      `${baseUrl.replace(/\/$/, "")}/tracks/search?term=${encodeURIComponent(q)}&limit=${limit}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
        },
      }
    );

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        ok: false,
        configured: true,
        message: `Epidemic Sound API merespons status ${upstream.status}. Periksa API Key & akses akun partner.`,
        tracks: [],
      });
    }

    const data = await upstream.json();
    const raw = data.entities?.tracks || data.tracks || data.items || [];
    const tracks = (Array.isArray(raw) ? raw : Object.values(raw))
      .map((t) => {
        const audioUrl =
          t.stems?.full?.lqMp3Url ||
          t.stems?.full?.mp3Url ||
          t.audioUrl ||
          t.previewUrl ||
          "";
        const artist =
          (Array.isArray(t.creatives?.mainArtists) && t.creatives.mainArtists.map((a) => a.name).join(", ")) ||
          t.artist ||
          "Epidemic Sound";
        return {
          id: String(t.id || t.kosmosId || ""),
          title: t.title || "Untitled Track",
          artist,
          duration: Number(t.length) || Number(t.duration) || 0,
          bpm: Number(t.bpm) || 0,
          mood: (Array.isArray(t.moods) && t.moods[0]?.displayTag) || t.genre || "Epidemic Sound",
          coverImage: t.coverArt?.sizes?.S || t.coverArtUrl || t.imageUrl || "",
          src: audioUrl,
        };
      })
      .filter((t) => t.src);

    return res.status(200).json({ ok: true, configured: true, tracks });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      configured: true,
      message: "Gagal menghubungi server Epidemic Sound API.",
      tracks: [],
    });
  }
}
