export default async function handler(req, res) {
  const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!sheetsUrl) {
    return res.status(200).json({ status: "offline", orders: [], message: "GOOGLE_SHEETS_WEBHOOK_URL not configured" });
  }

  try {
    if (req.method === "GET") {
      const r = await fetch(sheetsUrl, { method: "GET" });
      const data = await r.json();
      return res.status(200).json({ status: "ok", orders: Array.isArray(data.orders) ? data.orders : [] });
    }

    if (req.method === "POST") {
      const r = await fetch(sheetsUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body || {})
      });
      const data = await r.json().catch(() => ({}));
      return res.status(200).json({ status: "ok", result: data });
    }

    return res.status(405).json({ status: "error", message: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ status: "error", message: err.message });
  }
}
