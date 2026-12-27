export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }

  try {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;
    if (secret && req.headers["x-webhook-secret"] !== secret) {
      return res.status(401).json({ status: "error", message: "Unauthorized webhook" });
    }

    const {
      bookingCode = "",
      amount = 0,
      wallet = "TWQR / LINE Pay",
      transactionId = "",
      status = "PAID"
    } = req.body || {};

    const messageText = [
      "XAC NHAN DA NHAN TIEN COC - VIET VILLAGE (越村)",
      bookingCode ? `Ma don: ${bookingCode}` : "",
      `So tien: ${Number(amount).toLocaleString("en-US")} TWD`,
      `Cong thanh toan: ${wallet}`,
      transactionId ? `Ma giao dich: ${transactionId}` : "",
      `Trang thai: ${status}`
    ].filter(Boolean).join("\n");

    const results = { telegram: "skipped", line: "skipped" };

    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    const tgChatId = process.env.TELEGRAM_CHAT_ID;
    if (tgToken && tgChatId) {
      const tgRes = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: tgChatId, text: messageText })
      });
      results.telegram = tgRes.ok ? "sent" : `error_${tgRes.status}`;
    }

    const lineToken = process.env.LINE_CHANNEL_ACCESS_TOKEN;
    const lineTargetId = process.env.LINE_TARGET_ID;
    if (lineToken && lineTargetId) {
      const lineRes = await fetch("https://api.line.me/v2/bot/message/push", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${lineToken}`
        },
        body: JSON.stringify({
          to: lineTargetId,
          messages: [{ type: "text", text: messageText }]
        })
      });
      results.line = lineRes.ok ? "sent" : `error_${lineRes.status}`;
    }

    return res.status(200).json({ status: "success", results });
  } catch (err) {
    return res.status(500).json({ status: "error", message: err.message });
  }
}
