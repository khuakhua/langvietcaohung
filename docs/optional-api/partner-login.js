import { createSessionToken, hashToken, verifyPassword } from "../../lib/auth-utils.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }

  const { email = "", password = "", demoAccount = null } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ status: "error", message: "Thiếu email hoặc mật khẩu." });
  }

  // In production, look up `account` by email in DB and verify `passwordHash`.
  if (demoAccount && demoAccount.status !== "ACTIVE") {
    return res.status(403).json({ status: "error", message: "Tài khoản chưa được Admin duyệt." });
  }
  if (demoAccount && !verifyPassword(password, demoAccount.passwordHash)) {
    return res.status(401).json({ status: "error", message: "Sai thông tin đăng nhập." });
  }

  const rawToken = createSessionToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  // TODO: Store { tokenHash, accountId, partnerId, expiresAt } in `partner_sessions`.
  return res.status(200).json({
    status: "ok",
    token: rawToken,
    tokenHash,
    expiresAt,
    scope: "partner_isolated"
  });
}
