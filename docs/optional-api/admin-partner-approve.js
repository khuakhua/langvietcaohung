export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }
  const adminPin = process.env.ADMIN_PIN || "030288";
  if (req.headers["x-admin-pin"] !== adminPin) {
    return res.status(401).json({ status: "error", message: "Unauthorized admin" });
  }

  const { accountId = "", partnerId = "", decision = "ACTIVE", tier = "STANDARD", defaultCostTwd = 145 } = req.body || {};
  if (!accountId || !["ACTIVE", "SUSPENDED"].includes(decision)) {
    return res.status(400).json({ status: "error", message: "Invalid accountId or decision" });
  }

  return res.status(200).json({
    status: "ok",
    accountId,
    partnerId,
    decision,
    tier,
    defaultCostTwd: Number(defaultCostTwd),
    reviewedAt: new Date().toISOString()
  });
}
