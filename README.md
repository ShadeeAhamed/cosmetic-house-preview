# Cosmetic House LK — Isolated Review Preview

This repository is a separate, review-only environment. It is not the production repository and does not deploy to cosmetichouse.com.lk.

## Preview links
- [Storefront preview](https://shadeeahamed.github.io/cosmetic-house-preview/)
- [Admin dashboard preview](https://shadeeahamed.github.io/cosmetic-house-preview/admin.html)
- [Catalogue review preview](https://shadeeahamed.github.io/cosmetic-house-preview/catalogue-review.html)

The static GitHub Pages preview contains no live customer/order records and has no production checkout, WhatsApp, Shopify, KOKO or card-payment credentials configured.

## Backend and admin foundation
The backend source, role-based admin API, staff authentication, SQLite schema/adapter, JSON-to-SQLite migration utility and PDF invoice generator are staged here for isolated review. GitHub Pages cannot execute the Node backend. To exercise authenticated admin functions, run the API locally using Node.js 22.13+ and a separate test data directory.

```bash
cp .env.preview.example .env
npm test
npm run start:backend
```

The sample environment file contains placeholders only. Set a strong test-only `ADMIN_PIN`, and use only synthetic test data. Do not add production credentials, customer data, Shopify tokens, WhatsApp tokens, KOKO keys or PayHere credentials to this repository.

SQLite is opt-in using `SQLITE_DATABASE_FILE`. Use a disposable test database and inspect the dry-run report before migration. Do not migrate production JSON or activate a persistent production database from this preview.

## Preview scope and known limits
- This is an isolated static review plus backend source staging, not a live backend deployment.
- Admin login, staff permissions, order processing, invoice PDF storage and SQLite persistence require the local Node API and test-only configuration.
- Payment integrations remain inactive. KOKO remains coming soon pending official merchant credentials and verification.
- Production DNS, CNAME, main branch, backend host, payment settings and customer records are untouched.

Source UI: [production PR #8](https://github.com/ShadeeAhamed/cosmetic-house-lk/pull/8). Backend/admin foundation: [production PR #6](https://github.com/ShadeeAhamed/cosmetic-house-lk/pull/6).
