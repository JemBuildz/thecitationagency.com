#!/usr/bin/env node
/**
 * Pings IndexNow (Bing, ChatGPT Search, Microsoft Copilot, DuckDuckGo, Yandex)
 * with every URL listed in public/sitemap.xml.
 * Run AFTER deploying changes live: `node scripts/ping-indexnow.js`
 */
const fs = require("fs");
const path = require("path");

const HOST = "thecitationagency.com";
const KEY = "a4f9c28e71b64d309e5c1f8a2b7d4e63";
const SITEMAP_PATH = path.resolve(__dirname, "..", "public", "sitemap.xml");

async function main() {
  const xml = fs.readFileSync(SITEMAP_PATH, "utf8");
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  if (!urlList.length) throw new Error("No URLs found in sitemap.xml");

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList,
  };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  console.log(`IndexNow [${HOST}] -> HTTP ${res.status} (${urlList.length} URLs submitted)`);
  if (res.status >= 400) {
    console.error(await res.text());
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
