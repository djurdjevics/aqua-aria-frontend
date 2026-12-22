// SEO provera izgrađenog sajta: `npm run build && npm run seo-check`
// Prijavljuje grešku ako neka stranica nema osnovne SEO elemente ili ako interni link ne vodi nikuda.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

const SITE = "https://aquaaria.rs";
const DIST = "dist";
// Renderuje se na serveru, pa nema HTML fajl u dist-u
const SERVER_PAGES = ["/kontakt/"];

const problems = [];
const report = (page, message) => problems.push(`${page}: ${message}`);

const decode = (text) =>
  text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&");
const attr = (tag, name) => {
  const match = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return match ? decode(match[1]) : undefined;
};
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, "g")) ?? [];

const files = readdirSync(DIST, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith(".html"));

const pages = files.map((file) => {
  const path = "/" + relative(".", file).split(sep).join("/").replace(/index\.html$/, "");
  const html = readFileSync(join(DIST, file), "utf8");
  return { path, html };
});

const known = new Set([...pages.map((page) => page.path), ...SERVER_PAGES]);
const ids = new Map(pages.map(({ path, html }) => [path, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const sitemap = readFileSync(join(DIST, "sitemap-0.xml"), "utf8");
const inSitemap = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));

const seen = { title: new Map(), description: new Map() };
const unique = (kind, value, page) => {
  if (seen[kind].has(value)) report(page, `isti ${kind} kao ${seen[kind].get(value)}`);
  seen[kind].set(value, page);
};

for (const { path, html } of pages) {
  const is404 = path === "/404.html";
  const metas = tags(html, "meta");
  const meta = (name) => metas.map((tag) => (attr(tag, "name") === name || attr(tag, "property") === name ? attr(tag, "content") : undefined)).find(Boolean);

  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const description = meta("description") ?? "";
  if (!title) report(path, "nema title");
  if (title.length > 65) report(path, `title ima ${title.length} znakova (najviše 65)`);
  if (!description) report(path, "nema meta description");
  if (description.length > 165) report(path, `description ima ${description.length} znakova (najviše 165)`);
  unique("title", title, path);
  unique("description", description, path);

  if (!html.includes('lang="sr-Latn"')) report(path, "pogrešan lang");
  const h1 = tags(html, "h1").length;
  if (h1 !== 1) report(path, `broj H1 naslova: ${h1}`);
  let previous = 0;
  for (const [, level] of html.matchAll(/<h([1-6])\b/g)) {
    if (Number(level) > previous + 1) report(path, `preskočen nivo naslova: H${previous} → H${level}`);
    previous = Number(level);
  }

  const canonical = tags(html, "link").filter((tag) => attr(tag, "rel") === "canonical").map((tag) => attr(tag, "href"));
  if (is404) {
    if (!meta("robots")?.includes("noindex")) report(path, "404 mora biti noindex");
  } else {
    if (canonical.length !== 1 || canonical[0] !== SITE + path) report(path, `canonical: ${canonical.join(", ") || "nema"}`);
    if (!inSitemap.has(SITE + path)) report(path, "nije u mapi sajta");
  }

  const image = meta("og:image");
  if (!image || image.endsWith(".svg")) report(path, "nema odgovarajuće og:image");
  else if (image.startsWith(SITE) && !image.includes("/.netlify/") && !existsSync(join(DIST, new URL(image).pathname))) report(path, `og:image ne postoji: ${image}`);

  for (const tag of tags(html, "img")) {
    const alt = attr(tag, "alt");
    // alt="" je ispravan za ukrasne slike, ali atribut mora da postoji
    if (alt === undefined && !/\salt(\s|>|\/)/.test(tag)) report(path, `slika bez alt: ${attr(tag, "src")}`);
    if (/your alt|product image|avatar image/i.test(alt ?? "")) report(path, `privremeni alt: ${alt}`);
  }

  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(json);
    } catch (error) {
      report(path, `neispravan JSON-LD: ${error.message}`);
    }
  }

  for (const tag of tags(html, "a")) {
    const href = attr(tag, "href");
    if (!href) {
      report(path, "link bez href");
      continue;
    }
    if (!href.startsWith("/") && !href.startsWith("#")) continue;
    const url = new URL(href, SITE + path);
    if (!known.has(url.pathname)) report(path, `neispravan interni link: ${href}`);
    else if (url.search && !SERVER_PAGES.includes(url.pathname)) report(path, `link sa parametrima: ${href}`);
    else if (url.hash && ids.has(url.pathname) && !ids.get(url.pathname).has(url.hash.slice(1))) report(path, `sidro ne postoji: ${href}`);
  }
}

for (const loc of inSitemap) if (!known.has(new URL(loc).pathname)) report("sitemap", `nepostojeća stranica: ${loc}`);
for (const page of SERVER_PAGES) if (!inSitemap.has(SITE + page)) report("sitemap", `nedostaje ${page}`);

console.log(`Provereno stranica: ${pages.length}, u mapi sajta: ${inSitemap.size}`);
if (problems.length) {
  console.log(`Problema: ${problems.length}\n- ${[...new Set(problems)].join("\n- ")}`);
  process.exit(1);
}
console.log("Nema problema.");
