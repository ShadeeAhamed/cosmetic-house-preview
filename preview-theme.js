(() => {
  "use strict";
  const storageKey = "cosmetic-house-theme";
  const root = document.documentElement;
  const isValid = value => value === "light" || value === "dark";
  let theme = "light";
  try {
    const saved = localStorage.getItem(storageKey);
    theme = isValid(saved) ? saved : (isValid(root.dataset.theme) ? root.dataset.theme : "light");
  } catch {
    theme = isValid(root.dataset.theme) ? root.dataset.theme : "light";
  }
  const style = document.createElement("style");
  style.textContent = `
    .preview-theme-toggle{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;border:1px solid #e8dbe3;border-radius:999px;padding:.55rem .85rem;background:transparent;color:inherit;font:inherit;font-size:.78rem;font-weight:700;cursor:pointer;white-space:nowrap}
    .preview-theme-toggle:focus-visible{outline:3px solid #f72b91;outline-offset:3px}
    [data-theme="dark"] body{background:#121012!important;color:#f6eff3!important}
    [data-theme="dark"] .site-header{background:rgba(15,12,16,.97)!important;color:#f6eff3!important;border-color:#3a3039!important}
    [data-theme="dark"] .site-header a{color:#f6eff3}
    [data-theme="dark"] .page-card,[data-theme="dark"] .route-card,[data-theme="dark"] .product-details details,[data-theme="dark"] .brand-cloud a,[data-theme="dark"] .category-hub-card{background:#211b22!important;color:#f6eff3!important;border-color:#3a3039!important}
    [data-theme="dark"] .page-card img,[data-theme="dark"] .route-card img,[data-theme="dark"] .product-photo,[data-theme="dark"] .category-photo,[data-theme="dark"] .catalog-card-media{background:#29212a!important}
    [data-theme="dark"] .page-card small,[data-theme="dark"] .route-intro p,[data-theme="dark"] .product-description,[data-theme="dark"] .product-details p,[data-theme="dark"] .page-empty,[data-theme="dark"] .breadcrumb,[data-theme="dark"] .image-note,[data-theme="dark"] .category-copy p{color:#c7b8c4!important}
    [data-theme="dark"] .page-tools input,[data-theme="dark"] .catalog-search input,[data-theme="dark"] .catalog-tools select{background:#211b22!important;color:#f6eff3!important;border-color:#514350!important}
    [data-theme="dark"] .page-notice,[data-theme="dark"] .product-notice{background:#2b202a!important;color:#f6eff3!important;border-color:#57404f!important}
    [data-theme="dark"] .route-footer,[data-theme="dark"] .site-footer,[data-theme="dark"] .policy-footer{background:#171318!important;color:#c7b8c4!important;border-color:#3a3039!important}
    [data-theme="dark"] .catalog-card{background:#211b22!important;color:#f6eff3!important;border-color:#3a3039!important}
    [data-theme="dark"] .catalog-card-brand{color:#c7b8c4!important}\n    [data-theme="dark"] .catalog-image-placeholder,[data-theme="dark"] .route-card-placeholder{background:#29212a!important;color:#c7b8c4!important}
    [data-theme="dark"] .cart-preview-controls button{background:#211b22!important;color:#f6eff3!important;border-color:#514350!important}
    [data-theme="dark"] .category-copy span,[data-theme="dark"] .catalog-card-price,[data-theme="dark"] .product-price,[data-theme="dark"] .route-card-price{color:#ff6eb7!important}
    [data-theme="dark"] .product-page-body,[data-theme="dark"] .product-info{color:#f6eff3}
    @media(prefers-reduced-motion:reduce){.preview-theme-toggle{transition:none}}
  `;
  document.head.append(style);
  const header = document.querySelector(".site-header");
  const nav = header?.querySelector(".main-nav");
  if (!header || !nav) return;
  let button = nav.querySelector("[data-preview-theme-toggle]");
  if (!button) {
    button = document.createElement("button");
    button.type = "button";
    button.className = "preview-theme-toggle";
    button.dataset.previewThemeToggle = "true";
    button.setAttribute("aria-label", "Switch colour theme");
    nav.append(button);
  }
  const apply = value => {
    theme = value;
    root.dataset.theme = value;
    button.textContent = value === "dark" ? "Light mode" : "Dark mode";
    button.setAttribute("aria-pressed", value === "dark" ? "true" : "false");
    try { localStorage.setItem(storageKey, value); } catch {}
  };
  apply(theme);
  button.addEventListener("click", () => apply(theme === "dark" ? "light" : "dark"));
})();