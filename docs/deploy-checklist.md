# Checklist Up Len Website (v11.1-ready)

- [ ] Day cac file trong goi nay ra **goc repo GitHub** (co `index.html`, `manifest.webmanifest`, `sw.js`, `vercel.json`, `api/`).
- [ ] Cau hinh bien moi truong tren Vercel theo `.env.example` (`ADMIN_PIN=020288`, Telegram/LINE, `GOOGLE_SHEETS_WEBHOOK_URL`).
- [ ] Deploy Web App Google Apps Script (`Code.gs`) neu dung dong bo 2 chieu Sheets.
- [ ] Chay `npm run test:unit` truoc khi release.
- [ ] Kiem tra thu tren trinh duyet: `/manifest.webmanifest` khong 404, canh bao trung ca `29/12`, PIN sai/dung `020288`.
