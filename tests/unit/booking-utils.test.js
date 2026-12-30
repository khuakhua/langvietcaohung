import { describe, it, expect } from "vitest";
import { calculateBookingAmounts, extractOrderCode, resolvePaymentStatus, buildVietQrUrl } from "../../lib/booking-utils.js";

describe("booking-utils", () => {
  it("calculates total and 30% deposit with minimum 10 guests", () => {
    expect(calculateBookingAmounts(3, 250)).toEqual({
      guests: 10,
      pricePerGuest: 250,
      total: 2500,
      deposit: 750
    });
  });

  it("extracts order reference codes cleanly", () => {
    expect(extractOrderCode("SEVQR DH105 chuyen coc")).toBe("DH105");
    expect(extractOrderCode("VIETVILLAGE VV2901")).toBe("VV2901");
    expect(extractOrderCode("no code here")).toBe("");
  });

  it("handles partial payment and idempotency", () => {
    expect(resolvePaymentStatus("PENDING", 1000, 2500)).toEqual({ status: "PARTIAL_PAID", idempotent: false });
    expect(resolvePaymentStatus("PENDING", 2500, 2500)).toEqual({ status: "PAID", idempotent: false });
    expect(resolvePaymentStatus("PAID", 2500, 2500)).toEqual({ status: "PAID", idempotent: true });
  });

  it("builds VietQR image URL with sanitized memo", () => {
    const url = buildVietQrUrl({ bankCode: "MB", account: "0123456", accountName: "LE THANH TRUC", amount: 150000, memo: "DH-105" });
    expect(url).toContain("img.vietqr.io/image/MB-0123456-compact2.png");
    expect(url).toContain("addInfo=DH105");
  });
});
