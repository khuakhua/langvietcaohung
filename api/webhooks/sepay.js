// NOTE: For multi-instance Vercel production, persist txId in DB (bookings.bank_tx_id unique) or Google Sheets.
import { extractOrderCode, resolvePaymentStatus } from "../../lib/booking-utils.js";

const processedTxIds = new Set();

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }

  const secret = process.env.SEPAY_WEBHOOK_SECRET || process.env.SEPAY_API_KEY;
  const authHeader = req.headers["authorization"] || "";
  const tokenHeader = req.headers["x-sepay-secret"] || req.headers["x-webhook-secret"] || "";
  if (secret) {
    const valid =
      authHeader === `Bearer ${secret}` ||
      authHeader === `Apikey ${secret}` ||
      tokenHeader === secret;
    if (!valid) {
      return res.status(401).json({ status: "error", message: "Unauthorized SePay webhook" });
    }
  }

  const body = req.body || {};
  const txId = String(body.id || body.referenceCode || body.transactionId || "");
  const transferAmount = Number(body.transferAmount ?? body.amount ?? 0);
  const content = String(body.content || body.description || "");
  const expectedAmount = Number(body.expectedAmount ?? transferAmount);
  const currentStatus = String(body.currentStatus || "PENDING");

  if (txId && processedTxIds.has(txId)) {
    return res.status(200).json({ status: "ok", idempotent: true, txId });
  }

  const orderCode = extractOrderCode(content || body.code || "");
  if (!orderCode) {
    return res.status(200).json({ status: "ignored", reason: "NO_ORDER_CODE_FOUND" });
  }

  const resolved = resolvePaymentStatus(currentStatus, transferAmount, expectedAmount);
  if (txId) processedTxIds.add(txId);

  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChatId) {
    const msg = [
      "SEPAY VIETQR WEBHOOK",
      `Ma don: ${orderCode}`,
      `Tien vao: ${transferAmount.toLocaleString("en-US")} VND`,
      `Trang thai: ${resolved.status}${resolved.idempotent ? " (idempotent)" : ""}`,
      txId ? `Ma GD: ${txId}` : ""
    ].filter(Boolean).join("\n");
    await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: tgChatId, text: msg })
    }).catch(() => {});
  }

  return res.status(200).json({
    status: "ok",
    orderCode,
    paymentStatus: resolved.status,
    idempotent: resolved.idempotent,
    transferAmount,
    txId,
    paidAt: new Date().toISOString()
  });
}
