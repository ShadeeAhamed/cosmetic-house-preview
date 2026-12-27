# Cosmetic House LK — Preview Security & UI/UX Audit

Date: 2026-12-27
Scope: ShadeeAhamed/cosmetic-house-preview only, using non-destructive checks.

## Scope and limits

This review covers the public static preview, storefront source, and backend source staged for isolated local testing. Browser checks did not submit forms, create orders, call payment gateways, attempt credential guessing, or access real customer data. No third-party website was tested. This is not a certified penetration test, an external bug-bounty programme, or a production security assessment.

## Findings

### High — Product catalogue references many unavailable image files
The live product-listing check found that the catalogue contained hundreds of products whose referenced image paths were not present in the preview repository. This made the mobile product grid render blank/broken image slots. The repository currently contains a small curated set of real product images rather than a complete image for every catalogue item.

**Fix in this branch:** added category-aware image fallbacks using image assets that are present in the preview. The fallback alt text and title identify these as representative category images, not verified photos of the exact SKU. Exact product photography should replace these fallbacks before production.

### Medium — Homepage navigation linked to pages that were not deployed
The homepage referenced missing brands.html, blog.html, wishlist.html, contact.html, order tracking, and policy pages. Several returned HTTP 404.

**Fix in this branch:** include the existing brands.html in the Pages deployment allowlist; route unavailable journal/favourites/support destinations to existing, relevant pages or anchors instead of dead links.

### Medium — Login rate limiting trusted client-provided forwarding headers
The backend rate limiter used X-Forwarded-For / X-Real-IP directly. A direct client could spoof these headers and rotate the apparent IP to evade the in-memory login throttle.

**Fix in this branch:** throttle using the TCP peer address (request.socket.remoteAddress) rather than untrusted request headers. A future reverse-proxy deployment must configure the proxy to handle client IPs safely.

### Low — Backend default listener exposed all network interfaces
The backend defaulted to 0.0.0.0, even though the isolated preview is intended for local testing.

**Fix in this branch:** default the listener to 127.0.0.1. An explicit host override is still possible for a properly secured test deployment.

### Medium — Storefront deployment workflow omitted an existing brand page
The source page existed in the repository, but the static deployment allowlist did not include it.

**Fix in this branch:** add brands.html to the deployment list.

## Existing controls observed

- Preview storefront has a visible browsing-only notice and a client-side guard that blocks order form submission and disables checkout/WhatsApp order controls on the GitHub Pages preview hostname/path.
- Preview page metadata is marked noindex, nofollow.
- Backend admin login has a five-attempt / 15-minute in-memory throttle.
- Staff passwords use scrypt and constant-time comparison.
- Admin API responses include X-Content-Type-Options: nosniff, X-Frame-Options: DENY, Referrer-Policy, and Cache-Control: no-store.
- Payment notification logic checks signature verification, order existence, amount, currency, and already-paid status.
- GitHub Pages deployment stages static files only; the Node backend is not executed by Pages.

## Regression checks added

The preview CI now includes regression tests for internal homepage links, deployment of the brands page, presence of image fallback assets, preview order/checkout guards, loopback backend default, and noindex metadata. Syntax checks cover the storefront scripts as well as backend/admin scripts.

## Not yet verified

- No authenticated end-to-end admin workflow was run because the static Pages preview has no API backend attached.
- No live payment, Shopify, WhatsApp, email OTP, or webhook integration was exercised.
- No production DNS, production deployment, customer/order records, or production credentials were accessed.
- A full accessibility audit with assistive technology, a real-device matrix, load/performance testing, dependency/SCA scanning, and an independent external penetration test remain outstanding.
