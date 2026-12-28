import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const CATEGORY_DEFS = [
  { slug: "skincare", name: "Skincare", description: "Explore face-care essentials across cleansing, hydration and targeted treatments." },
  { slug: "sunscreen", name: "Sunscreen", description: "Browse daily sun-care products and SPF-labelled essentials." },
  { slug: "cleansers", name: "Cleansers", description: "Find face cleansers, cleansing foams and micellar products." },
  { slug: "serums", name: "Serums", description: "Explore serums, ampoules and concentrated treatment steps." },
  { slug: "moisturizers", name: "Moisturizers", description: "Browse moisturizers and facial creams for daily routines." },
  { slug: "makeup", name: "Makeup", description: "Explore makeup and colour cosmetics in the catalogue." },
  { slug: "hair-care", name: "Hair care", description: "Browse shampoo, conditioner, hair masks and hair treatments." },
  { slug: "body-care", name: "Body care", description: "Find body washes, body lotions, scrubs and body-care essentials." },
  { slug: "korean-beauty", name: "Korean beauty", description: "Explore K-beauty products and Korean skincare brands." },
];

const KOREAN_BRANDS = [
  "Anua", "Beauty of Joseon", "COSRX", "Medicube", "Torriden", "Round Lab",
  "SKIN1004", "Laneige", "Innisfree", "Some By Mi", "AXIS-Y", "Numbuzin",
  "celimax", "Dr. Althea", "TIRTIR", "Biodance", "K Secret", "Mary & May",
];

const css = `
:root{--ink:#171217;--paper:#fffafd;--rose:#f72b91;--muted:#796b73;--line:#eee0e8}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:Inter,Arial,sans-serif}
.preview-banner{padding:.55rem 1rem;background:#171217;color:white;text-align:center;font-size:.76rem;letter-spacing:.04em}
.site-header{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.9rem clamp(1rem,4vw,3rem);background:rgba(255,250,253,.96);border-bottom:1px solid var(--line);backdrop-filter:blur(16px)}
.brand{display:flex;align-items:center;gap:.7rem;color:inherit;text-decoration:none}.brand img{width:2.7rem;height:2.7rem;object-fit:contain}.brand strong{display:block;font-size:.96rem}.brand small{display:block;color:var(--muted);font-size:.68rem}
.main-nav{display:flex;flex-wrap:wrap;gap:.7rem 1.15rem}.main-nav a{color:inherit;text-decoration:none;font-size:.84rem}
.route-shell{max-width:1360px;margin:auto;padding:1rem clamp(.85rem,4vw,3rem) 3rem}
.breadcrumb{display:inline-block;margin:.8rem 0;color:var(--muted);font-size:.82rem;text-decoration:none}
.route-intro{padding:1rem 0 1.2rem}.route-eyebrow{color:var(--rose);font-size:.7rem;font-weight:800;letter-spacing:.17em;text-transform:uppercase}
.route-intro h1{margin:.35rem 0 .65rem;font:clamp(2.2rem,5vw,3.8rem)/1.03 Georgia,serif;letter-spacing:-.04em}
.route-intro p{max-width:65ch;color:var(--muted);line-height:1.65}
.route-count{margin:.5rem 0 1rem;color:var(--muted);font-size:.82rem}
.route-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem}
.route-card{display:flex;min-width:0;flex-direction:column;overflow:hidden;border:1px solid var(--line);border-radius:1rem;background:#fff;color:inherit;text-decoration:none;transition:transform .18s ease,box-shadow .18s ease}
.route-card:hover{transform:translateY(-3px);box-shadow:0 12px 30px #26101a12}
.route-card img{width:100%;aspect-ratio:1/1;object-fit:contain;padding:.8rem;background:#fff3f8}
.route-card-placeholder{width:100%;aspect-ratio:1/1;display:grid;place-items:center;padding:1rem;background:linear-gradient(135deg,#fff7fb,#f5e9ef);color:#9b8290;text-align:center;font-size:.72rem}
.route-filter-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.65rem;margin:1rem 0 .5rem}
.route-filter-bar input,.route-filter-bar select{min-width:10rem;max-width:100%;border:1px solid var(--line);border-radius:999px;padding:.72rem .9rem;background:#fff;color:var(--ink);font:inherit;font-size:.78rem}
.route-filter-bar input{flex:1 1 14rem}
.route-filter-bar label{display:grid;gap:.25rem;color:var(--muted);font-size:.68rem}
.route-count{margin:.5rem 0 1rem;color:var(--muted);font-size:.82rem}
.product-photo-placeholder{width:100%;height:100%;min-height:320px;display:grid;place-items:center;padding:2rem;background:linear-gradient(135deg,#fff7fb,#f5e9ef);color:#927d88;text-align:center;font-size:.8rem}
.product-photo-placeholder span{max-width:18ch;line-height:1.6}
.route-card-copy{display:grid;gap:.35rem;padding:.75rem}.route-card-brand{color:#8a7882;font-size:.63rem;letter-spacing:.12em;text-transform:uppercase}
.route-card-title{font-size:.84rem;line-height:1.35;font-weight:600;min-height:2.7em}.route-card-price{color:var(--rose);font-size:.92rem;font-weight:850}
.route-empty{padding:2rem;border:1px dashed var(--line);border-radius:1rem;color:var(--muted);text-align:center}
.route-footer{padding:1.6rem 1rem;border-top:1px solid var(--line);color:var(--muted);text-align:center;font-size:.78rem}
.product-detail{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:clamp(1.5rem,5vw,4rem);align-items:start;padding-top:1rem}
.product-photo{display:grid;place-items:center;position:sticky;top:6rem;min-height:420px;aspect-ratio:1/1;border-radius:1.25rem;background:#fff1f7;overflow:hidden}
.product-photo img{width:100%;height:100%;object-fit:contain;padding:clamp(1.5rem,5vw,4rem)}
.image-note{margin:.45rem 0;color:var(--muted);font-size:.72rem}
.product-info{padding:.5rem 0}.product-brand{font-size:.72rem;letter-spacing:.15em;text-transform:uppercase;color:var(--rose);font-weight:800}
.product-info h1{font:clamp(1.8rem,3.4vw,3rem)/1.08 Georgia,serif;margin:.65rem 0}
.product-price{font-size:1.8rem;font-weight:850;margin:1rem 0;color:var(--ink)}
.product-availability{font-size:.8rem;color:var(--muted)}
.product-description{line-height:1.65;color:#665761}
.product-details{margin:1.5rem 0;display:grid;gap:.55rem}
.product-details details{border:1px solid var(--line);border-radius:.8rem;background:white;padding:.9rem 1rem}
.product-details summary{cursor:pointer;font-weight:750}.product-details p{color:var(--muted);font-size:.86rem;line-height:1.6}
.product-actions{display:flex;gap:.6rem;flex-wrap:wrap;margin:1rem 0}
.product-actions button{border:0;border-radius:999px;padding:.9rem 1.2rem;background:var(--ink);color:white;font:inherit;font-weight:750;cursor:pointer}
.product-actions button.secondary{background:#fbe8f1;color:#7b2851;border:1px solid #f0cede}
.product-notice{padding:.9rem 1rem;background:#fff3f8;border:1px solid #f0d9e5;border-radius:.8rem;color:#694b5c;font-size:.82rem;line-height:1.55}
@media(max-width:900px){.route-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:650px){.site-header{align-items:flex-start;flex-direction:column;padding:.75rem .9rem}.main-nav{gap:.5rem .9rem}.main-nav a{font-size:.78rem}.route-shell{padding:.6rem .75rem 2rem}.route-intro{padding:.8rem 0}.route-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:.58rem}.route-card{border-radius:.8rem}.route-card img{padding:.4rem}.route-card-copy{padding:.55rem;gap:.25rem}.route-card-title{font-size:.73rem}.route-card-price{font-size:.8rem}.product-detail{grid-template-columns:1fr;gap:1rem}.product-photo{position:relative;top:auto;min-height:0}.product-info h1{font-size:2rem}.product-price{font-size:1.5rem}}
@media(prefers-reduced-motion:reduce){.route-card{transition:none}}
`;

function slugify(value) {
  return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function textOf(product) {
  return [product.name, product.brand, product.category, product.type].filter(Boolean).join(" ").toLowerCase();
}

export function matchesCategory(product, categorySlug) {
  const text = textOf(product);
  const category = String(product.category || "").toLowerCase();
  const type = String(product.type || "").toLowerCase();
  const hair = category === "shampoos & hair" || category === "hair care" || /shampoo|conditioner|hair mask|hair oil|hair treatment/.test(text);
  const body = category === "body wash" || /body lotion|body wash|body scrub|body polish|body oil|body mist|body fragrance|bath salt/.test(text);
  const makeup = category === "makeup" || /lip tint|lipstick|lip balm|foundation|concealer|mascara|eyeliner|blush|contour|highlighter|makeup palette|eyeshadow/.test(text);
  if (categorySlug === "korean-beauty") return KOREAN_BRANDS.some(brand => String(product.brand || "").toLowerCase().includes(brand.toLowerCase()));
  if (categorySlug === "hair-care") return hair;
  if (categorySlug === "body-care") return body;
  if (categorySlug === "makeup") return makeup;
  if (categorySlug === "sunscreen") return /spf|sunscreen|sun cream|sun serum|uvmune|sun protection/.test(text) || category === "sunscreen" || type === "sunscreen";
  if (categorySlug === "cleansers") return !hair && !body && /cleanser|cleansing|face wash|facial wash|micellar water|cleansing foam/.test(text) || category === "face wash" || type === "cleanser";
  if (categorySlug === "serums") return !hair && !body && !makeup && /serum|ampoule|essence/.test(text) || type === "serum";
  if (categorySlug === "moisturizers") return !hair && !body && !makeup && /moistur|moisturiser|moisturizer|face cream|facial cream|sleeping mask|eye cream/.test(text) || category === "moisturizers" || type === "moisturiser";
  if (categorySlug === "skincare") return !hair && !body && !makeup && /(serum|ampoule|essence|toner|cleanser|face wash|facial|sunscreen|spf|moistur|cream|mask|retinol|niacinamide|eye care|skin care|skincare|peel|exfoliat)/.test(text);
  return false;
}

function isGenericCopy(product) {
  const desc = String(product.description || "");
  return !desc || /is listed as|adds more choice|can be paired into|supplier-approved product image slot|check the product label and suitability/i.test(desc);
}

function safeDescription(product) {
  return isGenericCopy(product)
    ? "A verified product description has not yet been added for this item. Please check the packaging and contact Cosmetic House for product-specific guidance."
    : String(product.description);
}

function money(value) {
  return "Rs. " + Number(value || 0).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function withBase(html, publicBase) {
  const base = `<base href="${publicBase}/">`;
  return html.replace(/<head([^>]*)>/i, match => match + base);
}

function productCard(product, publicBase, availableImages) {
  const href = `${publicBase}/products/${encodeURIComponent(product.slug)}/`;
  const title = escapeHtml(product.name || "Beauty product");
  const brand = escapeHtml(product.brand || "Cosmetic House");
  const search = escapeHtml([product.name, product.brand, product.category, product.type].filter(Boolean).join(" "));
  const exactImage = Boolean(product.image && availableImages.has(product.image));
  const imageMarkup = exactImage
    ? `<img src="${publicBase}/${escapeHtml(product.image)}" alt="${title}" loading="lazy">`
    : '<div class="route-card-placeholder" role="img" aria-label="Exact product photo unavailable"><span>Photo unavailable in preview</span></div>';
  return `<a class="route-card" href="${href}" data-brand="${brand.toLowerCase()}" data-price="${Number(product.price) || 0}" data-search="${search.toLowerCase()}">
    ${imageMarkup}
    <span class="route-card-copy"><span class="route-card-brand">${brand}</span><strong class="route-card-title">${title}</strong><span class="route-card-price">${money(product.price)}</span></span>
  </a>`;
}

function filterCollectionMarkup(products, includeBrand, publicBase, availableImages) {
  const brandOptions = [...new Set(products.map(product => String(product.brand || "").trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b))
    .map(brand => '<option value="' + escapeHtml(brand.toLowerCase()) + '">' + escapeHtml(brand) + '</option>')
    .join("");
  const brandControl = includeBrand
    ? '<label>Brand<select id="route-brand"><option value="">All brands</option>' + brandOptions + '</select></label>'
    : "";
  const controls = '<div class="route-filter-bar">' +
    '<input id="route-search" type="search" placeholder="Search this collection" aria-label="Search this collection">' +
    brandControl +
    '<label>Price<select id="route-price"><option value="">All prices</option><option value="under5000">Under Rs. 5,000</option><option value="5000to10000">Rs. 5,000–10,000</option><option value="over10000">Over Rs. 10,000</option></select></label>' +
    '<label>Sort by<select id="route-sort"><option value="featured">Featured</option><option value="name">Name A–Z</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label>' +
    '</div>';
  const cards = products.map(product => productCard(product, publicBase, availableImages)).join("");
  const script = '<script>(function(){' +
    'const grid=document.getElementById("route-grid"),search=document.getElementById("route-search"),brand=document.getElementById("route-brand"),price=document.getElementById("route-price"),sort=document.getElementById("route-sort"),count=document.getElementById("route-count"),empty=document.getElementById("route-empty");' +
    'if(!grid||!search||!price||!sort||!count||!empty)return;' +
    'const all=Array.from(grid.querySelectorAll(".route-card"));' +
    'function render(){const q=search.value.trim().toLowerCase(),selectedBrand=brand?brand.value:"",range=price.value;let visible=all.filter(card=>{const amount=Number(card.dataset.price||0);return(!q||String(card.dataset.search||"").includes(q))&&(!selectedBrand||card.dataset.brand===selectedBrand)&&(range==="under5000"?amount<5000:range==="5000to10000"?amount>=5000&&amount<=10000:range==="over10000"?amount>10000:true);});' +
    'if(sort.value==="name")visible.sort((a,b)=>String(a.dataset.search).localeCompare(String(b.dataset.search)));' +
    'if(sort.value==="low")visible.sort((a,b)=>Number(a.dataset.price||0)-Number(b.dataset.price||0));' +
    'if(sort.value==="high")visible.sort((a,b)=>Number(b.dataset.price||0)-Number(a.dataset.price||0));' +
    'grid.replaceChildren(...visible);count.textContent=visible.length+(visible.length===1?" product":" products");empty.hidden=visible.length>0;}' +
    'search.addEventListener("input",render);if(brand)brand.addEventListener("change",render);price.addEventListener("change",render);sort.addEventListener("change",render);render();' +
    '})();</script>';
  return controls +
    '<p class="route-count" id="route-count">' + products.length + (products.length === 1 ? " product" : " products") + '</p>' +
    '<section class="route-grid" id="route-grid">' + cards + '</section>' +
    '<p class="route-empty" id="route-empty" hidden>No products match these filters. Try changing your search or filters.</p>' +
    script;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"]/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" })[ch]);
}

function routeHeader() {
  return `<div class="preview-banner"><strong>PREVIEW</strong> — Browsing only. Orders and payments are disabled.</div>
<header class="site-header"><a class="brand" href="/cosmetic-house-preview/"><img src="/cosmetic-house-preview/cosmetic-house-logo.jpeg" alt="Cosmetic House LK logo"><span><strong>Cosmetic House.lk</strong><small>Premium beauty store</small></span></a>
<nav class="main-nav"><a href="/cosmetic-house-preview/">Home</a><a href="/cosmetic-house-preview/shop/">Shop</a><a href="/cosmetic-house-preview/categories/">Categories</a><a href="/cosmetic-house-preview/brands/">Brands</a><a href="/cosmetic-house-preview/about/">About</a><a href="/cosmetic-house-preview/search/">Search</a><a href="/cosmetic-house-preview/favourites/">Favourites</a><a href="/cosmetic-house-preview/cart/">Cart</a><a href="/cosmetic-house-preview/login/">Login</a><a href="/cosmetic-house-preview/contact/">Contact</a></nav></header>`;
}

function pageShell(title, description, body, publicBase) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)} | Cosmetic House.lk</title><meta name="description" content="${escapeHtml(description)}"><meta name="robots" content="noindex,nofollow">
<base href="${publicBase}/"><style>${css}</style></head><body>${routeHeader()}${body}<footer class="route-footer">Cosmetic House.lk · Isolated browsing preview · Orders and payments are disabled.</footer><script src="${publicBase}/preview-theme.js"></script></body></html>`;
}

export async function generatePreviewRoutes({ siteRoot, publicBase = "/cosmetic-house-preview" }) {
  const catalog = JSON.parse(await readFile(path.join(siteRoot, "catalog-data.json"), "utf8"));
  if (!Array.isArray(catalog) || catalog.length === 0) throw new Error("Preview catalogue is missing or empty.");
  const slugs = catalog.map(product => product.slug);
  if (new Set(slugs).size !== slugs.length) throw new Error("Product slugs must be unique before route generation.");
  const rootPath = path.resolve(siteRoot);
  const availableImages = new Set();
  for (const product of catalog) {
    const image = String(product.image || "");
    if (!image) continue;
    const imagePath = path.resolve(rootPath, image);
    if (!imagePath.startsWith(rootPath + path.sep)) continue;
    try { await access(imagePath); availableImages.add(image); } catch { /* Exact photo not available in this preview. */ }
  }
  const writePage = async (route, html) => {
    const folder = path.join(siteRoot, route);
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, "index.html"), html, "utf8");
  };

  const copiedPages = [
    ["shop", "products.html"], ["search", "search.html"], ["favourites", "wishlist.html"], ["about", "about.html"],
    ["cart", "cart.html"], ["login", "login.html"], ["contact", "contact.html"],
    ["categories", "categories.html"], ["brands", "brands.html"],
  ];
  for (const [route, source] of copiedPages) {
    let html = await readFile(path.join(siteRoot, source), "utf8");
    html = withBase(html, publicBase);
    if (route === "shop" && !/class="preview-banner"/i.test(html)) {
      html = html.replace(/<body>/i, '<body><div class="preview-banner" role="status"><strong>PREVIEW</strong> — Browsing only. Orders and payments are disabled.</div>');
    }
    await writePage(route, html);
  }

  const categoryIndexLinks = CATEGORY_DEFS.map(category =>
    `<a class="route-card" href="${publicBase}/categories/${category.slug}/"><span class="route-card-copy"><strong class="route-card-title">${category.name}</strong><span>${category.description}</span></span></a>`
  ).join("");
  await writePage("categories", pageShell("Beauty Categories", "Browse Cosmetic House by category.", `
    <main class="route-shell"><a class="breadcrumb" href="${publicBase}/">Home / Categories</a><section class="route-intro"><span class="route-eyebrow">SHOP YOUR WAY</span><h1>Explore beauty by category</h1><p>Choose a category to see matching products from the current catalogue.</p></section><section class="route-grid">${categoryIndexLinks}</section></main>`, publicBase));

  const brands = [...new Map(catalog.filter(p => p.brand && p.brand.trim())
    .map(p => [slugify(p.brand), p.brand.trim()])).entries()].sort((a,b)=>a[1].localeCompare(b[1]));
  const brandLinks = brands.map(([slug, name]) =>
    `<a class="route-card" href="${publicBase}/brands/${slug}/"><span class="route-card-copy"><strong class="route-card-title">${escapeHtml(name)}</strong><span>Browse products from this brand</span></span></a>`
  ).join("");
  await writePage("brands", pageShell("Beauty Brands", "Browse brands in the Cosmetic House product catalogue.", `
    <main class="route-shell"><a class="breadcrumb" href="${publicBase}/">Home / Brands</a><section class="route-intro"><span class="route-eyebrow">THE BRAND EDIT</span><h1>Discover beauty brands</h1><p>Explore brands currently represented in the product catalogue.</p></section><section class="route-grid">${brandLinks}</section></main>`, publicBase));

  for (const category of CATEGORY_DEFS) {
    const matches = catalog.filter(product => matchesCategory(product, category.slug));
    const collection = filterCollectionMarkup(matches, true, publicBase, availableImages);
    const body = `<main class="route-shell"><a class="breadcrumb" href="${publicBase}/categories/">Home / Categories / ${category.name}</a><section class="route-intro"><span class="route-eyebrow">CATEGORY EDIT</span><h1>${category.name}</h1><p>${category.description}</p></section>${collection}</main>`;
    await writePage(`categories/${category.slug}`, pageShell(category.name, category.description, body, publicBase));
  }

  for (const [slug, name] of brands) {
    const matches = catalog.filter(product => slugify(product.brand) === slug);
    const collection = filterCollectionMarkup(matches, false, publicBase, availableImages);
    const body = `<main class="route-shell"><a class="breadcrumb" href="${publicBase}/brands/">Home / Brands / ${escapeHtml(name)}</a><section class="route-intro"><span class="route-eyebrow">BRAND EDIT</span><h1>${escapeHtml(name)}</h1><p>Products listed under ${escapeHtml(name)} in the Cosmetic House catalogue.</p></section>${collection}</main>`;
    await writePage(`brands/${slug}`, pageShell(name, `Browse ${name} products at Cosmetic House.lk.`, body, publicBase));
  }

  for (const product of catalog) {
    const imageExists = Boolean(product.image && availableImages.has(product.image));
    const imageMarkup = imageExists
      ? `<img src="${publicBase}/${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="eager">`
      : '<div class="product-photo-placeholder" role="img" aria-label="Exact product photo unavailable"><span>Exact product photo is not available in this preview.</span></div>';
    const description = safeDescription(product);
    const route = `products/${product.slug}`;
    const body = `<main class="route-shell"><a class="breadcrumb" href="${publicBase}/shop/">Home / Shop / ${escapeHtml(product.brand || "")}</a>
      <section class="product-detail"><div><div class="product-photo">${imageMarkup}</div></div>
      <div class="product-info"><span class="product-brand">${escapeHtml(product.brand || "Cosmetic House")} · ${escapeHtml(product.category || product.type || "Beauty")}</span>
      <h1>${escapeHtml(product.name)}</h1><div class="product-price">${money(product.price)}</div><p class="product-availability">Availability: confirmed on request</p>
      <p class="product-description">${escapeHtml(description)}</p>
      <div class="product-actions"><button type="button" id="add-cart">Add to bag</button><button type="button" class="secondary" id="save-favourite">Save to favourites</button></div>
      <div class="product-notice">PREVIEW — Browsing only. Orders and payments are disabled. KOKO instalments are coming soon and are not available in this preview.</div>
      <div class="product-details">
       <details open><summary>Product information</summary><p>${escapeHtml(isGenericCopy(product) ? "Detailed product information has not yet been verified for this item." : product.description)}</p></details>
       <details><summary>How to use</summary><p>Follow the directions printed on the product packaging. Product-specific usage instructions are not verified in this preview.</p></details>
       <details><summary>Ingredients</summary><p>Ingredient information is not currently verified in this preview. Please check the product packaging before use.</p></details>
       <details><summary>Reviews</summary><p>Customer reviews and ratings are not available in this preview.</p></details>
      </div></div></section></main>
      <script src="${publicBase}/catalog-data.js"></script><script>
      const slug=${JSON.stringify(product.slug)};
      const cartKey="cosmetic-house-cart", wishKey="cosmetic-house-wishlist";
      const get=(key)=>{try{const v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?v:[]}catch{return []}};
      document.getElementById("add-cart").addEventListener("click",()=>{const cart=get(cartKey);cart.push({slug});localStorage.setItem(cartKey,JSON.stringify(cart));document.getElementById("add-cart").textContent="Added to bag";});
      document.getElementById("save-favourite").addEventListener("click",()=>{const ids=get(wishKey);if(!ids.includes(slug))ids.unshift(slug);localStorage.setItem(wishKey,JSON.stringify(ids.slice(0,80)));document.getElementById("save-favourite").textContent="Saved";});
      </script>`;
    await writePage(route, pageShell(product.name, `Browse ${product.name} from ${product.brand || "Cosmetic House"}.`, body, publicBase));
  }

  return {
    products: catalog.length,
    brands: brands.length,
    categories: CATEGORY_DEFS.length,
    productRoutes: catalog.length,
    categoryRoutes: CATEGORY_DEFS.length,
    brandRoutes: brands.length,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const siteRoot = path.resolve(process.argv[2] || "_site");
  const publicBase = process.argv[3] || "/cosmetic-house-preview";
  const result = await generatePreviewRoutes({ siteRoot, publicBase });
  process.stdout.write(JSON.stringify(result) + "\n");
}
