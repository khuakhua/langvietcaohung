# Luong Thanh Toan & Dong Bo (v11 Commerce)

1. **Nhanh Cao Hung (TWD / LINE Pay / TWQR):** QR 5 vi, canh bao trung lich + xac nhan dat tiep, PIN mac dinh `030288`, dong bo 2 chieu Google Sheets (`/api/orders` + `Code.gs`).
2. **Nhanh VN tuy chon (VietQR + SePay):** Endpoint `/api/webhooks/sepay` xac thuc `SEPAY_WEBHOOK_SECRET` / `SEPAY_API_KEY`, trich xuat ma don (`DH...` / `BOOK...` / `VV...`), xu ly idempotent, phan biet `PARTIAL_PAID` va `PAID`.
3. **Kiem thu tu dong:**
   - Unit: `npm run test:unit` (Vitest)
   - E2E: `npm run test:e2e` (Playwright)
