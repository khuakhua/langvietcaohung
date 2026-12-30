import { hashToken } from "../../lib/auth-utils.js";

async function resolvePartnerSession(req) {
  const auth = req.headers["authorization"] || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return null;
  // TODO: Query `partner_sessions` joined with `partner_accounts` by hashToken(token) and check expires_at > now().
  return {
    tokenHash: hashToken(token),
    partnerId: req.headers["x-partner-id"] || "",
    role: "PARTNER_VIEW_REQUEST"
  };
}

export default async function handler(req, res) {
  const session = await resolvePartnerSession(req);
  if (!session || !session.partnerId) {
    return res.status(401).json({ status: "error", message: "Unauthorized partner session" });
  }

  if (req.method === "GET") {
    // Always filter strictly by session.partnerId (never accept partnerId from query to widen access)
    return res.status(200).json({
      status: "ok",
      partnerId: session.partnerId,
      bookings: [],
      note: "Connect DB query: WHERE partner_id = $1 ORDER BY booking_date ASC"
    });
  }

  if (req.method === "PATCH" || req.method === "PUT" || req.method === "DELETE") {
    return res.status(403).json({
      status: "error",
      message: "Đối tác không được sửa/xóa trực tiếp đơn đã chốt. Vui lòng gửi POST /api/change-requests để Admin duyệt."
    });
  }

  return res.status(405).json({ status: "error", message: "Method not allowed" });
}
