// ============================================================
// NETLIFY FUNCTION v2: PROXY MULTIMODAL SEGURO PARA GEMINI API
// Lee GEMINI_API_KEY desde Variables de Entorno en Netlify
// ============================================================

export default async (req, context) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  const apiKey = Netlify.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error: "GEMINI_API_KEY no configurada en las variables de entorno de Netlify."
      }),
      {
        status: 501,
        headers: { "Content-Type": "application/json" }
      }
    );
  }

  try {
    const payload = await req.json();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await resp.text();
    return new Response(data, {
      status: resp.status,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
