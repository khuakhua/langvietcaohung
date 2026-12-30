import { calculateBookingAmounts } from "../../lib/booking-utils.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }

  const adminPin = process.env.ADMIN_PIN || "030288";
  if (req.headers["x-admin-pin"] !== adminPin) {
    return res.status(401).json({ status: "error", message: "Unauthorized" });
  }

  const {
    crCode,
    decision,
    adminNote = "",
    currentBooking,
    proposedChanges = {}
  } = req.body || {};

  if (!crCode || !["APPROVED", "REJECTED"].includes(decision)) {
    return res.status(400).json({ status: "error", message: "Invalid crCode or decision" });
  }

  if (decision === "REJECTED") {
    return res.status(200).json({
      status: "ok",
      crCode,
      decision: "REJECTED",
      adminNote,
      reviewedAt: new Date().toISOString()
    });
  }

  const merged = { ...currentBooking, ...proposedChanges };
  const amounts = calculateBookingAmounts(merged.guests, merged.price_twd || merged.price || 250, 0.3);

  return res.status(200).json({
    status: "ok",
    crCode,
    decision: "APPROVED",
    updatedBooking: {
      ...merged,
      total_twd: amounts.total,
      deposit_twd: amounts.deposit,
      balance_twd: amounts.total - amounts.deposit
    },
    auditLog: {
      booking_code: merged.code,
      action: `APPROVED_${crCode}`,
      actor: "admin",
      detail: { proposedChanges, adminNote }
    },
    reviewedAt: new Date().toISOString()
  });
}
