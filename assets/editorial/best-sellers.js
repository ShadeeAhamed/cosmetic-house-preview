(() => {
  "use strict";
  const grid = document.querySelector("[data-best-sellers]");
  const dialog = document.querySelector("[data-best-seller-dialog]");
  const detail = document.querySelector("[data-best-seller-detail]");
  if (!grid) return;
  const catalog = Array.isArray(window.COSMETIC_HOUSE_CATALOG) ? window.COSMETIC_HOUSE_CATALOG : [];
  const existingImages = new Set([
    "assets/products/laneige-water-sleeping-mask-70ml.jpg",
    "assets/products/celimax-the-vita-a-retinol-shot-tightening-serum-30ml.jpg",
    "assets/products/skin1004-madagascar-centella-tone-brightening-capsule-ampoule.jpg",
    "assets/products/medicube-pdrn-pink-peptide-serum.jpg",
    "assets/products/dove-renewing-glow-pink-clay-shower-gel-500-ml.jpg",
    "assets/products/mac-m-a-c-sculpt-glow-duo-highlight-contour-palette.jpg",
    "assets/products/beauty-of-joseon-glow-serum-propolis-niacinamide.jpg",
    "assets/products/the-ordinary-hyaluronic-acid-2-b5.jpg",
    "assets/products/the-ordinary-niacinamide-10-zinc-1.jpg"
  ]);
  const picks = catalog.filter(p => p && p.category === "Best Moving" && p.slug && existingImages.has(p.image) && Number(p.price) > 0).slice(0, 4);
  const money = value => "LKR " + Number(value).toLocaleString("en-LK", {maximumFractionDigits:0});
  if (!picks.length) {
    grid.innerHTML = '<p class="ch-best-sellers-loading">Our popular picks are being refreshed. Please explore the full collection.</p>';
    return;
  }
  grid.replaceChildren(...picks.map(product => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ch-best-seller-card";
    button.setAttribute("aria-label", "View details for " + product.name);
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";
    image.onerror = () => { image.onerror = null; image.src = "cosmetic-house-logo.jpeg"; };
    const copy = document.createElement("span");
    copy.className = "ch-best-seller-card-copy";
    const brand = document.createElement("span");
    brand.className = "ch-best-seller-brand";
    brand.textContent = product.brand || "Beauty";
    const name = document.createElement("span");
    name.className = "ch-best-seller-name";
    name.textContent = product.name;
    const price = document.createElement("span");
    price.className = "ch-best-seller-price";
    price.textContent = money(product.price);
    const open = document.createElement("span");
    open.className = "ch-best-seller-open";
    open.textContent = "Quick view ↗";
    copy.append(brand,name,price,open);
    button.append(image,copy);
    button.addEventListener("click", () => {
      if (!dialog || !detail) return;
      detail.replaceChildren();
      const photo = document.createElement("img");
      photo.src = product.image;
      photo.alt = product.name;
      const heading = document.createElement("h3");
      heading.textContent = product.name;
      const brandText = document.createElement("p");
      brandText.textContent = product.brand || "Cosmetic House selection";
      const description = document.createElement("p");
      description.textContent = product.note && !/beauty selected for cosmetic house/i.test(product.note) ? product.note : "A selected product from our Best Moving collection. Please confirm current availability before ordering.";
      const priceText = document.createElement("strong");
      priceText.textContent = money(product.price);
      const browse = document.createElement("a");
      browse.className = "ch-detail-browse";
      browse.href = "#shop";
      browse.textContent = "Explore the full collection";
      browse.addEventListener("click", () => dialog.close());
      detail.append(photo,brandText,heading,description,priceText,browse);
      if (typeof dialog.showModal === "function") dialog.showModal();
    });
    return button;
  }));
  document.querySelector("[data-best-seller-close]")?.addEventListener("click", () => dialog?.close());
})();