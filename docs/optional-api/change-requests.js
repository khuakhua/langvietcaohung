export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }

  const {
    bookingCode = "",
    partnerId = "",
    requestedBy = "",
    reason = "",
    changes = {}
  } = req.body || {};

  if (!bookingCode || !reason || Object.keys(changes).length === 0) {
    return res.status(400).json({ status: "error", message: "Missing bookingCode, reason, or changes" });
  }

  const crCode = "CR" + Date.now().toString().slice(-6);
  const record = {
    crCode,
    bookingCode,
    partnerId,
    requestedBy: requestedBy || "partner",
    reason,
    changes,
    status: "PENDING",
    createdAt: new Date().toISOString()
  };

  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChatId) {
    const text = [
      `YEU CAU SUA DON [${crCode}]`,
      `Ma don: ${bookingCode} | Doi tac: ${partnerId}`,
      `Nguoi gui: ${record.requestedBy}`,
      `Ly do: ${reason}`,
      `Noi dung de nghi: ${JSON.stringify(changes)}`
    ].join("\n");
    await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: tgChatId, text })
    }).catch(() => {});
  }

  return res.status(201).json({ status: "ok", changeRequest: record });
}
