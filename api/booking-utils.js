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
