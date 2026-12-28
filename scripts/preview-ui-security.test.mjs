import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { constants } from "node:fs";

const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");

test("primary navigation destinations exist as standalone preview pages", async () => {
  for (const path of ["products.html", "categories.html", "brands.html", "search.html", "wishlist.html", "login.html", "contact.html", "cart.html"]) {
    await access(new URL("../" + path, import.meta.url), constants.F_OK);
  }
  const html = await read("index.html");
  assert.match(html, /href="search\//);
  assert.match(html, /href="favourites\//);
  assert.match(html, /href="login\//);
  assert.match(html, /href="contact\//);
});

test("brand directory is included in the Pages deployment allowlist", async () => {
  const workflow = await read(".github/workflows/deploy-pages.yml");
  assert.match(workflow, /categories\.html brands\.html/);
});

test("catalogue never substitutes unrelated product photos", async () => {
  const browser = await read("products-browser.js");
  const generator = await read("scripts/generate-preview-routes.mjs");
  assert.doesNotMatch(browser, /fallbackImages|fallbackFor/);
  assert.match(browser, /catalog-image-placeholder/);
  assert.match(generator, /availableImages/);
  assert.match(generator, /route-card-placeholder/);
  assert.match(generator, /product-photo-placeholder/);
  assert.match(generator, /Exact product photo is not available/);
});

test("preview mode blocks order forms and checkout actions on GitHub Pages", async () => {
  const script = await read("script.js");
  assert.match(script, /location\.hostname === "shadeeahamed\.github\.io"/);
  assert.match(script, /location\.pathname\.startsWith\("\/cosmetic-house-preview"\)/);
  assert.match(script, /\[data-checkout\], \[data-whatsapp-checkout\], \[data-whatsapp-quick\]/);
  assert.match(script, /live ordering is disabled/i);
});

test("preview safety guard remains scoped to the isolated GitHub Pages preview host", async () => {
  const script = await read("script.js");
  assert.match(script, /location\.hostname === "shadeeahamed\.github\.io"/);
  assert.doesNotMatch(script, /location\.hostname === "preview\.cosmetichouse\.com\.lk"/);
});

test("preview backend defaults to loopback rather than all network interfaces", async () => {
  const server = await read("whatsapp-bot-server.mjs");
  assert.match(server, /process\.env\.HOST \|\| "127\.0\.0\.1"/);
});

test("homepage collections exclude known broken product images", async () => {
  const collections = await read("assets/editorial/home-collections.js");
  assert.doesNotMatch(collections, /beauty-of-joseon-relief-sun-rice-probiotics-spf50-pa\.jpg|cosrx-low-ph-good-morning-gel-cleanser\.jpg/);
  assert.match(collections, /skin1004-madagascar-centella-tone-brightening-capsule-ampoule/);
});

test("homepage mobile header has a bounded responsive layout", async () => {
  const html = await read("index.html");
  assert.match(html, /preview-mobile-header-fix/);
  assert.match(html, /grid-template-columns:minmax\(0,1fr\) auto/);
  assert.match(html, /flex-wrap:wrap/);
});

test("homepage is excluded from search indexing", async () => {
  const html = await read("index.html");
  assert.match(html, /name="robots" content="noindex, nofollow/);
});

test("preview admin dashboard clearly describes local demo data", async () => {
  const html = await read("admin.html");
  assert.match(html, /browser-only demo data/i);
  assert.match(html, /No live orders, customer records/i);
});


test("single catalogue search results are centred and use singular count grammar", async () => {
  const browser = await read("products-browser.js");
  const page = await read("products.html");
  assert.match(browser, /list\.length===1\?" product":" products"/);
  assert.match(browser, /classList\.toggle\("is-single-result",list\.length===1\)/);
  assert.match(page, /\.catalog-grid\{display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\);gap:1rem\}/);
});


test("product detail and quick-view images open a full-screen image preview from an accessible plus button", async () => {
  const script = await read("script.js");
  const styles = await read("styles.css");
  assert.ok(script.includes("function openProductImagePreview(image)"));
  assert.ok(script.includes('productPageContent.addEventListener("click", (event) => {'));
  assert.ok(script.includes('quickViewContent?.addEventListener("click", (event) => {'));
  assert.ok(script.includes('event.target.closest(".product-image-zoom")'));
  assert.ok(script.includes('aria-label="Enlarge product image"'));
  assert.ok(styles.includes(".product-image-preview[open]{display:grid}"));
  assert.ok(styles.includes("object-fit:contain"));
  assert.ok(styles.includes(".product-image-zoom{position:absolute"));
});

test("homepage hero uses the supplied cropped beauty campaign asset", async () => {
  const html = await read("index.html");
  assert.match(html, /assets\/editorial\/cosmetic-house-final-hero\.webp/);
  assert.doesNotMatch(html, /signature-model-glasses\.webp/);
  await access(new URL("../assets/editorial/cosmetic-house-final-hero.webp", import.meta.url), constants.F_OK);
});


test("catalogue product cards open their unique product detail routes instead of repeating the search", async () => {
  const browser = await read("products-browser.js");
  assert.match(browser, /const href="products\//);
  assert.match(browser, /aria-label="View details for /);
  assert.doesNotMatch(browser, /href="products\.html\?q=/);
});

test("catalogue category navigation hides the scrollbar while remaining horizontally scrollable", async () => {
  const page = await read("products.html");
  assert.match(page, /\.catalog-categories::-webkit-scrollbar\{display:none\}/);
  assert.match(page, /overscroll-behavior-x:contain/);
});

test("existing product detail view can resolve products from the full searchable catalogue", async () => {
  const script = await read("script.js");
  assert.match(script, /window\.COSMETIC_HOUSE_CATALOG \|\| \[\]/);
  assert.match(script, /products\.push\(\{/);
  assert.match(script, /source\.slug/);
  assert.match(script, /renderProductPage\(index\)/);
});

test("mobile catalogue uses blush two-column product cards with clear brand, price and detail action", async () => {
  const page = await read("products.html");
  const browser = await read("products-browser.js");
  assert.match(page, /\.catalog-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(page, /\.catalog-card-media\{position:relative/);
  assert.match(page, /background:#fff4f8/);
  assert.match(browser, /catalog-card-badge/);
  assert.match(browser, /catalog-card-price/);
  assert.match(browser, /catalog-card-action/);
});
test("legacy product detail information uses accessible verified-information sections", async () => {
  const script = await read("script.js");
  const styles = await read("styles.css");
  assert.match(script, /<details open><summary>Product information/);
  assert.match(script, /<summary>Ingredients/);
  assert.match(script, /<summary>How to use/);
  assert.match(styles, /\.detail-list details/);
  assert.match(styles, /\.detail-list summary::after/);
});


test("preview navigation separates search, favourites, login, and contact destinations", async () => {
  const html = await read("index.html");
  assert.match(html, /href="search\//);
  assert.match(html, /href="favourites\//);
  assert.match(html, /href="login\//);
  assert.match(html, /href="contact\//);
  assert.doesNotMatch(html, /Favourites<\/a>[^<]*<\/nav>/);
});

test("homepage collection product cards open their matching product detail routes", async () => {
  const collections = await read("assets/editorial/home-collections.js");
  assert.match(collections, /a\.href="products\/"\+encodeURIComponent\(p\.slug\)/);
  assert.doesNotMatch(collections, /products\.html\?q=/);
});

test("preview Pages bundle does not publish the old custom-domain CNAME", async () => {
  const workflow = await read(".github/workflows/deploy-pages.yml");
  assert.doesNotMatch(workflow, /robots\.txt CNAME/);
});

test("product cards and details do not invent review ratings or stock status", async () => {
  const script = await read("script.js");
  assert.match(script, /function productRating\(_product\) \{\s*return null;/);
  assert.match(script, /Availability confirmed on request/);
  assert.doesNotMatch(script, /seed % 11 === 0/);
  assert.doesNotMatch(script, /return "Limited Stock"/);
});

test("WhatsApp links are not enabled as preview order channels", async () => {
  const script = await read("script.js");
  assert.match(script, /data-whatsapp-quick/);
  assert.match(script, /live ordering is disabled/i);
});

test("independent search page indexes product name, brand and category", async () => {
  const page = await read("search.html");
  assert.match(page, /p\.name,p\.brand,p\.category,p\.type/);
  assert.match(page, /a?\.href="products\/"\+encodeURIComponent/);
});

test("favourites page reads and removes browser-saved product IDs", async () => {
  const page = await read("wishlist.html");
  assert.match(page, /cosmetic-house-wishlist/);
  assert.match(page, /localStorage/);
  assert.match(page, /href="products\/"\+encodeURIComponent/);
});

test("login preview does not simulate customer authentication", async () => {
  const page = await read("login.html");
  assert.match(page, /does not create accounts, authenticate customers/);
});

test("cart preview is browsing-only and renders locally stored items", async () => {
  const page = await read("cart.html");
  assert.match(page, /cosmetic-house-cart/);
  assert.match(page, /No orders or payments are processed/);
});

test("contact page provides verified business social links", async () => {
  const page = await read("contact.html");
  assert.match(page, /instagram\.com\/cosmetic_house\.lk/);
  assert.match(page, /tiktok\.com\/@cosmetic_house\.lk/);
  assert.match(page, /facebook\.com\/CosmeticHouse\.lkk/);
});

test("preview cart persists slugs between pages", async () => {
  const script = await read("script.js");
  assert.match(script, /localStorage\.getItem\("cosmetic-house-cart"/);
  assert.match(script, /localStorage\.setItem\("cosmetic-house-cart"/);
});

test("cart drawer supports real quantity increments, decrements and removal by slug", async () => {
  const script = await read("script.js");
  assert.match(script, /function changeCartQuantity\(slug, delta\)/);
  assert.match(script, /data-quantity-plus/);
  assert.match(script, /data-quantity-minus/);
  assert.match(script, /data-remove-slug/);
  assert.match(script, /groupedItems\.map/);
  assert.match(script, /product\.price \* quantity/);
});

test("cart preview page supports quantity controls and recalculates subtotal", async () => {
  const page = await read("cart.html");
  assert.match(page, /data-plus/);
  assert.match(page, /data-minus/);
  assert.match(page, /data-remove/);
  assert.match(page, /Basket subtotal/);
  assert.match(page, /localStorage\.setItem\("cosmetic-house-cart"/);
});

test("favourites page supports removing saved products", async () => {
  const page = await read("wishlist.html");
  assert.match(page, /data-remove-favourite/);
  assert.match(page, /localStorage\.setItem\("cosmetic-house-wishlist"/);
});

test("product merchandising badges do not make unsupported popularity claims", async () => {
  const script = await read("script.js");
  assert.match(script, /function productTag\(product\) \{\s*return String\(product\.category \|\| product\.type \|\| "Beauty"\);/);
  assert.doesNotMatch(script, /Customer Favorite|Trending|Hot Selling|Luxury Pick/);
});

test("shop filters can combine category search brand and price range", async () => {
  const page = await read("products.html");
  const browser = await read("products-browser.js");
  assert.match(page, /id="catalog-brand"/);
  assert.match(page, /id="catalog-price"/);
  assert.match(page, /Product availability is confirmed on request/);
  assert.match(browser, /&&\(!brandFilter\.value\|\|norm\(p\.brand\)===brandFilter\.value\)&&matchesPrice\(p\.price\)/);
  assert.match(browser, /function matchesPrice\(price\)/);
  assert.match(browser, /function updateQueryState\(\)/);
  assert.doesNotMatch(browser, /BEST SELLER/);
});

test("legacy fallback product detail does not display unverified product claims or related-product images as a gallery", async () => {
  const script = await read("script.js");
  const start = script.indexOf("function renderProductPage(index)");
  const end = script.indexOf("function selectedPaymentMethod()", start);
  const detail = script.slice(start, end);
  assert.match(detail, /verified product description has not yet been added/i);
  assert.match(detail, /Ingredient details are not verified/);
  assert.match(detail, /Availability confirmed on request/);
  assert.match(detail, /Customer reviews and ratings are not available/);
  assert.doesNotMatch(detail, /100% authentic sourcing|Estimated delivery is usually|related\.slice/);
  assert.match(detail, /href="cart\//);
  assert.match(detail, /data-add=/);
});

test("legacy fallback product detail can save a product to browser favourites", async () => {
  const script = await read("script.js");
  assert.match(script, /data-toggle-wishlist/);
  assert.match(script, /cosmetic-house-wishlist/);
});

test("shared theme control persists light and dark mode across standalone preview pages", async () => {
  const theme = await read("preview-theme.js");
  const workflow = await read(".github/workflows/deploy-pages.yml");
  const generator = await read("scripts/generate-preview-routes.mjs");
  assert.match(theme, /cosmetic-house-theme/);
  assert.match(theme, /data-theme/);
  assert.match(theme, /preview-theme-toggle/);
  assert.match(theme, /localStorage\.setItem/);
  assert.match(workflow, /script\.js preview-theme\.js styles\.css/);
  assert.match(generator, /preview-theme\.js/);
  for (const page of ["products.html","search.html","wishlist.html","cart.html","login.html","contact.html","about.html","categories.html","brands.html","faq.html"]) {
    const html = await read(page);
    assert.match(html, /preview-theme\.js/);
  }
});

test("shop category chips preserve combined search brand and price filters without leaving shop", async () => {
  const browser = await read("products-browser.js");
  assert.match(browser, /c==="All products"\?"shop\/"\:"shop\/\?category="/);
  assert.match(browser, /cats\.addEventListener\("click"[\s\S]*?activeCategory=selected==="All products"\?"All products":selected;updateQueryState\(\);renderCategories\(\);render\(\);/);
  assert.match(browser, /if\(brandFilter\.value\)next\.set\("brand",brandFilter\.value\)/);
  assert.match(browser, /if\(priceFilter\.value\)next\.set\("price",priceFilter\.value\)/);
});

test("about page is clearly marked as a browsing-only preview", async () => {
  const about = await read("about.html");
  assert.match(about, /PREVIEW/);
  assert.match(about, /Orders and payments are disabled/);
  assert.match(about, /href="about\//);
});
