import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { generatePreviewRoutes } from "./generate-preview-routes.mjs";

test("generates unique static product, category, brand and shopping routes from the catalogue", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "cosmetic-preview-routes-"));
  try {
    await mkdir(path.join(root, "assets"), { recursive: true });
    await writeFile(path.join(root, "catalog-data.json"), JSON.stringify([
      { name: "Example Niacinamide Serum", slug: "example-niacinamide-serum", brand: "Beauty of Joseon", category: "Best Moving", type: "Serum", price: 5000, image: "assets/serum.jpg", description: "Adds more choice to the Cosmetic House catalog." },
      { name: "Example SPF50 Sunscreen", slug: "example-spf50-sunscreen", brand: "Beauty of Joseon", category: "Sunscreen", type: "Sunscreen", price: 6000, image: "assets/sun.jpg", description: "Verified description for the sample sunscreen." },
      { name: "Example Hair Shampoo", slug: "example-hair-shampoo", brand: "TRESemme", category: "Shampoos & Hair", type: "Beauty", price: 2500, image: "assets/shampoo.jpg" },
      { name: "Example Body Lotion", slug: "example-body-lotion", brand: "Dove", category: "Body Wash", type: "Body lotion", price: 3000, image: "assets/lotion.jpg" },
    ]), "utf8");
    for (const file of ["products.html", "search.html", "wishlist.html", "cart.html", "login.html", "contact.html", "about.html", "categories.html", "brands.html"]) {
      await writeFile(path.join(root, file), "<!doctype html><html><head><title>Page</title></head><body>Preview page</body></html>", "utf8");
    }
    const result = await generatePreviewRoutes({ siteRoot: root, publicBase: "/cosmetic-house-preview" });
    assert.equal(result.products, 4);
    assert.equal(result.categories, 9);
    assert.equal(result.productRoutes, 4);
    assert.equal(result.brandRoutes, 3);
    const serumPage = await readFile(path.join(root, "products", "example-niacinamide-serum", "index.html"), "utf8");
    assert.match(serumPage, /Example Niacinamide Serum/);
    assert.match(serumPage, /verified for this item/i);\n    assert.match(serumPage, /product-photo-placeholder/);\n    assert.doesNotMatch(serumPage, /cosmetic-house-logo\\.jpeg/);
    const brandPage = await readFile(path.join(root, "brands", "beauty-of-joseon", "index.html"), "utf8");
    assert.match(brandPage, /Example Niacinamide Serum/);\n    assert.match(brandPage, /id="route-search"/);\n    assert.match(brandPage, /id="route-price"/);\n    assert.match(brandPage, /id="route-sort"/);\n    assert.doesNotMatch(brandPage, /id="route-brand"/);
    const categoryPage = await readFile(path.join(root, "categories", "serums", "index.html"), "utf8");
    assert.match(categoryPage, /Example Niacinamide Serum/);\n    assert.match(categoryPage, /id="route-brand"/);\n    assert.match(categoryPage, /id="route-price"/);\n    assert.match(categoryPage, /route-card-placeholder/);
    const sunscreenPage = await readFile(path.join(root, "categories", "sunscreen", "index.html"), "utf8");
    assert.match(sunscreenPage, /Example SPF50 Sunscreen/);
    const shopPage = await readFile(path.join(root, "shop", "index.html"), "utf8");
    assert.match(shopPage, /<base href="\/cosmetic-house-preview\/">/);
    const loginPage = await readFile(path.join(root, "login", "index.html"), "utf8");
    assert.match(loginPage, /Preview page/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("route generation refuses duplicate product slugs", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "cosmetic-preview-duplicates-"));
  try {
    await writeFile(path.join(root, "catalog-data.json"), JSON.stringify([
      { slug: "same-product" }, { slug: "same-product" },
    ]), "utf8");
    await assert.rejects(() => generatePreviewRoutes({ siteRoot: root }), /slugs must be unique/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
