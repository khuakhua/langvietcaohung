import { hashPassword } from "../../lib/auth-utils.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }

  const {
    companyCode = "",
    companyName = "",
    contactName = "",
    phone = "",
    email = "",
    password = ""
  } = req.body || {};

  const cleanEmail = String(email).trim().toLowerCase();
  if (!companyName.trim() || !cleanEmail.includes("@") || String(password).length < 8) {
    return res.status(400).json({
      status: "error",
      message: "Vui lòng nhập tên công ty, email hợp lệ và mật khẩu tối thiểu 8 ký tự."
    });
  }

  const partnerId = "ptr_" + Date.now().toString(36);
  const account = {
    id: "acc_" + Date.now().toString(36),
    partnerId,
    companyCode: (companyCode || companyName).toUpperCase().replace(/[^A-Z0-9]+/g, "_").slice(0, 20),
    companyName: companyName.trim(),
    contactName: contactName.trim(),
    phone: phone.trim(),
    email: cleanEmail,
    passwordHash: hashPassword(password),
    role: "PARTNER_VIEW_REQUEST",
    status: "PENDING_APPROVAL", // Admin kích hoạt trước khi cho thao tác đoàn thật
    createdAt: new Date().toISOString()
  };

  // TODO: Persist `partner` + `account` in PostgreSQL/Supabase with unique email & partner_id.
  return res.status(201).json({
    status: "ok",
    account: {
      id: account.id,
      partnerId: account.partnerId,
      companyCode: account.companyCode,
      companyName: account.companyName,
      email: account.email,
      role: account.role,
      status: account.status
    },
    message: "Đã đăng ký tài khoản đối tác. Vui lòng chờ Admin phê duyệt kích hoạt."
  });
}
