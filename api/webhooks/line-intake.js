import { parseMessengerBooking } from "../../lib/booking-utils.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }
  const secret = process.env.MESSENGER_WEBHOOK_SECRET;
  if (secret && req.headers["x-webhook-secret"] !== secret) {
    return res.status(401).json({ status: "error", message: "Unauthorized webhook" });
  }

  const body = req.body || {};
  const rawText = String(body.text || body.message || (body.events?.[0]?.message?.text) || "");
  const parsed = parseMessengerBooking(rawText);
  const draftCode = "VV_IN_" + Date.now().toString().slice(-5);

  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChatId && rawText) {
    const msg = [
      `LINE INTAKE DRAFT [${draftCode}]`,
      `Cong ty: ${parsed.company || "Chua ro"}`,
      `HDV: ${parsed.guide || "Chua ro"} (${parsed.phone || "Chua co SDT"})`,
      `Ngay/Ca: ${parsed.date || ""} | ${parsed.meal || ""} (${parsed.eta || ""}-${parsed.etd || ""})`,
      `Khach: ${parsed.guests} | Menu: ${parsed.price} TWD`,
      parsed.note ? `Ghi chu: ${parsed.note}` : ""
    ].filter(Boolean).join("\n");
    await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: tgChatId, text: msg })
    }).catch(() => {});
  }

  return res.status(200).json({
    status: "ok",
    channel: "LINE",
    draftCode,
    reviewStatus: "PENDING_ADMIN_REVIEW",
    parsed
  });
}
