import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { constants } from "node:fs";

const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");

test("homepage internal page links resolve to files in the preview repository", async () => {
  const html = await read("index.html");
  const hrefs = [...html.matchAll(/href=["']([^"'#?]+\.html)(?:[?#][^"']*)?["']/g)].map((match) => match[1]);
  const unique = [...new Set(hrefs)];
  for (const href of unique) {
    await access(new URL("../" + href, import.meta.url), constants.F_OK);
  }
  assert.ok(unique.includes("products.html"));
  assert.ok(unique.includes("categories.html"));
  assert.ok(unique.includes("faq.html"));
});

test("brand directory is included in the Pages deployment allowlist", async () => {
  const workflow = await read("../.github/workflows/deploy-pages.yml");
  assert.match(workflow, /categories\.html brands\.html/);
});

test("catalogue image fallbacks point to real preview image assets", async () => {
  const browser = await read("products-browser.js");
  const paths = [...browser.matchAll(/"((?:assets\/products\/)[^"]+\.(?:jpg|png|webp))"/g)].map((m) => m[1]);
  assert.ok(paths.length >= 7, "expected category-specific image fallbacks");
  for (const path of new Set(paths)) {
    await access(new URL("../" + path, import.meta.url), constants.F_OK);
  }
  assert.match(browser, /Representative category image/);
});

test("preview mode continues to block order forms and checkout actions", async () => {
  const script = await read("script.js");
  assert.match(script, /location\.hostname === "shadeeahamed\.github\.io"/);
  assert.match(script, /location\.pathname\.startsWith\("\/cosmetic-house-preview"\)/);
  assert.match(script, /\[data-checkout\], \[data-whatsapp-checkout\], \[data-whatsapp-quick\]/);
  assert.match(script, /live ordering is disabled/i);
});

test("preview backend defaults to loopback rather than all network interfaces", async () => {
  const server = await read("whatsapp-bot-server.mjs");
  assert.match(server, /process\.env\.HOST \|\| "127\.0\.0\.1"/);
});

test("preview homepage is explicitly excluded from search indexing", async () => {
  const html = await read("index.html");
  assert.match(html, /name="robots" content="noindex, nofollow/);
});
