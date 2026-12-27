export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }

  try {
    const {
      eventType = "NEW_BOOKING",
      bookingCode = "",
      company = "",
      guideName = "",
      phone = "",
      lineId = "",
      date = "",
      mealTime = "",
      guests = 0,
      pricePerGuest = 250,
      total = 0,
      deposit = 0,
      paymentMethod = "LINE Pay",
      paymentStatus = "Chờ quét mã cọc 30%",
      conflictAck = false,
      lang = "vi",
      note = "",
      summaryText = ""
    } = req.body || {};

    const messageText =
      summaryText ||
      [
        eventType === "DAILY_REPORT"
          ? "BAO CAO CA DOAN - VIET VILLAGE (CAO HUNG)"
          : eventType === "PAYMENT_CONFIRMED"
          ? "XAC NHAN THANH TOAN COC - VIET VILLAGE (越村)"
          : "DON DAT TIEC / DOAN MOI - VIET VILLAGE (越村)",
        bookingCode ? `Ma don: ${bookingCode}` : "",
        company ? `Doan / Khach: ${company}` : "",
        guideName ? `HDV / Lien he: ${guideName} (${phone || "Chua co SDT"}${lineId ? " | LINE: " + lineId : ""})` : "",
        date ? `Ngay & Ca: ${date} | ${mealTime}` : "",
        conflictAck ? "Canh bao trung lich: Khach da xac nhan van muon dat tiep" : "",
        guests ? `So khach: ${guests} nguoi (${pricePerGuest} TWD/suat)` : "",
        total
          ? `Tong: ${Number(total).toLocaleString("en-US")} TWD | Coc 30%: ${Number(deposit).toLocaleString("en-US")} TWD`
          : "",
        `Thanh toan: ${paymentMethod} (${paymentStatus})`,
        `Ngon ngu: ${String(lang).toUpperCase()}`,
        note ? `Ghi chu: ${note}` : ""
      ]
        .filter(Boolean)
        .join("\n");

    const results = { telegram: "skipped", line: "skipped", sheets: "skipped" };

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

    const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    if (sheetsUrl) {
      const shRes = await fetch(sheetsUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body || {})
      });
      results.sheets = shRes.ok ? "synced" : `error_${shRes.status}`;
    }

    return res.status(200).json({ status: "success", results });
  } catch (err) {
    return res.status(500).json({ status: "error", message: err.message });
  }
}
