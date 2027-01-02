export function calculateBookingAmounts(guests, pricePerGuest, depositRate = 0.3) {
  const safeGuests = Math.max(10, Number(guests || 0));
  const safePrice = Math.max(100, Number(pricePerGuest || 0));
  const total = safeGuests * safePrice;
  const deposit = Math.round(total * depositRate);
  return { guests: safeGuests, pricePerGuest: safePrice, total, deposit };
}

export function extractOrderCode(text = "") {
  const match = String(text).toUpperCase().match(/\b(VV\d{4,8}|DH\d{3,8}|BOOK\d{3,8})\b/);
  return match ? match[1] : "";
}

export function resolvePaymentStatus(currentStatus, paidAmount, expectedAmount) {
  const normalized = String(currentStatus || "PENDING").toUpperCase();
  if (normalized === "PAID" || normalized === "CONFIRMED") {
    return { status: normalized, idempotent: true };
  }
  const paid = Number(paidAmount || 0);
  const expected = Number(expectedAmount || 0);
  if (expected > 0 && paid < expected) {
    return { status: "PARTIAL_PAID", idempotent: false };
  }
  return { status: "PAID", idempotent: false };
}

export function buildVietQrUrl({ bankCode, account, accountName, amount, memo }) {
  const params = new URLSearchParams({
    amount: String(Math.max(0, Math.round(Number(amount || 0)))),
    addInfo: String(memo || "").replace(/[^A-Za-z0-9]/g, ""),
    accountName: String(accountName || "")
  });
  return `https://img.vietqr.io/image/${encodeURIComponent(bankCode || "MB")}-${encodeURIComponent(account || "")}-compact2.png?${params.toString()}`;
}

export function parseMessengerBooking(rawText = "") {
  const text = String(rawText || "");
  const pick = (patterns) => {
    for (const re of patterns) {
      const m = text.match(re);
      if (m && m[1]) return m[1].trim();
    }
    return "";
  };
  const company = pick([/Công ty:\s*(.+)/i, /Company:\s*(.+)/i, /旅行社:\s*(.+)/i]);
  const guide = pick([/HDV:\s*(.+)/i, /Guide:\s*(.+)/i, /領隊:\s*(.+)/i]);
  const phone = pick([/SĐT[^:]*:\s*(.+)/i, /Phone[^:]*:\s*(.+)/i, /電話[^:]*:\s*(.+)/i]);
  const date = pick([/Ngày:\s*(\d{4}-\d{2}-\d{2})/i, /Date:\s*(\d{4}-\d{2}-\d{2})/i]);
  const meal = pick([/Ca:\s*(.+)/i, /Slot:\s*(.+)/i]);
  const etaEtd = pick([/ETA[-–]ETD:\s*([0-9:]+\s*[-–]\s*[0-9:]+)/i]);
  const [eta = "", etd = ""] = etaEtd ? etaEtd.split(/\s*[-–]\s*/) : [];
  const guests = Math.max(10, Number(pick([/Khách:\s*(\d+)/i, /Guests:\s*(\d+)/i]) || 10));
  const price = Math.max(100, Number(pick([/Menu:\s*(\d+)/i, /Price:\s*(\d+)/i]) || 250));
  const note = pick([/Ghi chú:\s*(.+)/i, /Note:\s*(.+)/i]);
  const attachUrl = pick([/Sơ đồ:\s*(https?:\/\/\S+)/i]);
  return { company, guide, phone, date, meal, eta, etd, guests, price, note, attachUrl };
}
