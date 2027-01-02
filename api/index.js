export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,x-admin-pin");
    return res.status(200).end();
  }

  const action = (req.query?.action || req.body?.action || "health").toString();

  if (action === "health") {
    return res.status(200).json({ ok: true, service: "langvietcaohung", functions: 1 });
  }

  if (action === "verify-pin") {
    const pin = (req.body?.pin || req.headers["x-admin-pin"] || "").toString().trim();
    const expected = (process.env.ADMIN_PIN || "").toString().trim();
    if (!expected) return res.status(500).json({ ok: false, error: "ADMIN_PIN not configured" });
    return res.status(200).json({ ok: pin === expected });
  }

  if (action === "notify-order") {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) {
      return res.status(200).json({ ok: false, skipped: true, reason: "Missing Telegram env vars" });
    }
    const order = req.body || {};
    const text = [
      "🍜 ĐƠN MỚI - 越村 Làng Việt (Cao Hùng)",
      `Khách: ${order.name || "Khách đoàn"}`,
      `SĐT/Liên hệ: ${order.phone || "-"}`,
      `Số khách: ${order.guests || "-"} | Thời gian: ${order.time || "-"}`,
      `Ghi chú: ${order.note || "-"}`
    ].join("\n");

    try {
      const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text })
      });
      const tgData = await tgRes.json();
      return res.status(200).json({ ok: Boolean(tgData.ok), telegram: tgData });
    } catch (err) {
      return res.status(500).json({ ok: false, error: String(err) });
    }
  }

  return res.status(404).json({ ok: false, error: "Unknown action" });
}
