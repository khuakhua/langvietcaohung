# 越村 Viet Village — Kaohsiung Banquet & B2B Management System (v16.4)

Gói hoàn chỉnh hợp nhất cho repo GitHub (`khuakhua/langvietcaohung`) và Vercel:
- **Frontend & PWA:** `index.html`, `sw.js` (cache `viet-village-v16.4-github-complete`), `vercel.json`, `robots.txt`, `sitemap.xml`
- **Gallery Manifest:** `assets/gallery/manifest.json`
- **Serverless API (`api/`):**
  - `notify.js`, `orders.js`, `orders-b2b.js`, `payment-webhook.js`, `gallery-upload.js`, `booking-utils.js`
  - `change-requests.js`, `change-requests-review.js`
  - `auth-utils.js`, `partner-register.js`, `partner-login.js`, `partner-bookings.js`, `admin-partner-approve.js`
  - `webhooks/sepay.js`, `webhooks/line-intake.js`, `webhooks/zalo-intake.js`
- **Google Sheets Backend:** `Code.gs` (dán vào Extensions → Apps Script, chạy `setupSheets()`, deploy Web App, gắn URL vào `GOOGLE_SHEETS_WEBHOOK_URL`)
- **Docs & Tests:** `docs/HUONG-DAN-SU-DUNG-VI-ZH.md`, `docs/MESSENGER-QUICK-SYNC.md`, `docs/schema.sql`, `docs/schema-v2-b2b.sql`, `docs/schema-partner-rls.sql`, `tests/`

## Biến môi trường trên Vercel
- `ADMIN_PIN=030288`
- `GOOGLE_SHEETS_WEBHOOK_URL=...`
- `TELEGRAM_BOT_TOKEN=...`
- `TELEGRAM_CHAT_ID=...`
- `MESSENGER_WEBHOOK_SECRET=...` (tùy chọn)
