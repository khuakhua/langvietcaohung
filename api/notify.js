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
      date = "",
      mealTime = "",
      guests = 0,
      pricePerGuest = 250,
      total = 0,
      deposit = 0,
      paymentMethod = "Chuyển khoản TW / ATM",
      paymentStatus = "Chờ xác nhận cọc",
      note = "",
      summaryText = ""
    } = req.body || {};

    const messageText =
      summaryText ||
      [
        eventType === "DAILY_REPORT"
          ? "BAO CAO CA DOAN - VIET VILLAGE (CAO HUNG)"
          : "DON DAT TIEC / DOAN MOI - VIET VILLAGE (越村)",
        bookingCode ? `Ma don: ${bookingCode}` : "",
        company ? `Cong ty / Doan: ${company}` : "",
        guideName ? `HDV / Lien he: ${guideName} (${phone || "Chua co SDT"})` : "",
        date ? `Ngay & Ca: ${date} | ${mealTime}` : "",
        guests ? `So khach: ${guests} nguoi (${pricePerGuest} TWD/suat)` : "",
        total
          ? `Tong uoc tinh: ${Number(total).toLocaleString("en-US")} TWD | Coc 30%: ${Number(deposit).toLocaleString("en-US")} TWD`
          : "",
        `Thanh toan: ${paymentMethod} (${paymentStatus})`,
        note ? `Luu y bep: ${note}` : ""
      ]
        .filter(Boolean)
        .join("\n");

    const results = { telegram: "skipped", line: "skipped" };

    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    const tgChatId = process.env.TELEGRAM_CHAT_ID;
    if (tgToken && tgChatId) {
      const tgRes = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: messageText
        })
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
