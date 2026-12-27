// Writes /guides/ and adds the plain company statement, search titles and guide links to service pages.
// Run from the project root, after build_inner_pages.mjs if that was run: node scripts/build_guides.mjs
import fs from "node:fs";
import { guides, services } from "./guides_content.mjs";
const site = "https://aicloudstrategist.com", V = "20261227g", day = "2026-12-27";
// Picture and focus point for each guide.
const pics = {
  "finops-consultant-or-tool": ["/assets/hero/50.jpg", "50% 45%"], "cloud-cogs-for-the-board": ["/assets/hero/33.jpg", "64% 55%"], "choose-ai-automation-agency": ["/assets/hero/16.jpg", "50% 75%"],
  "ai-chatbot-testing-checklist": ["/assets/hero/55.jpg", "28% 45%"], "ai-agent-security-checklist": ["/assets/hero/8.jpg", "85% 30%"], "ai-monitoring-checklist": ["/assets/hero/101.jpg", "64% 45%"],
  "whatsapp-lead-follow-up": ["/assets/hero/3.jpg", "50% 45%"], "dpdp-readiness-checklist": ["/assets/hero/203.jpg", "80% 30%"], "choose-website-company": ["/assets/hero/2.jpg", "55% 100%", "auto 160%"],
  "choose-digital-marketing-agency": ["/assets/hero/75-still.jpg", "50% 60%"], "agentic-finops": ["/assets/hero/7.jpg", "72% 25%"], "ai-cost-governance": ["/assets/hero/3.jpg", "50% 45%"], "ai-automation-singapore": ["/assets/hero/2.jpg", "55% 100%", "auto 160%"], "reduce-manual-work": ["/assets/hero/21-still.jpg", "50% 135%", "auto 160%"],
  "video-ads-from-product-photos": ["/assets/ai-creative-studio/images/ad-wall.jpg", "50% 45%"],
};
const text = (s) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");
const attr = (s) => text(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

// Footer: one Guides link under Company, on every public page.
const publicFiles = ["index.html", "about/index.html", "contact.html", "privacy.html", "terms.html", "privacy", "terms", "404.html", "thank-you.html", ...Object.keys(services).map((d) => `${d}/index.html`)];
for (const file of publicFiles) {
  const old = fs.readFileSync(file, "utf8");
  if (old.includes('<a href="/guides/">Guides</a>')) continue;
  const now = old.replace('<a href="/#faq">Common questions</a>', '<a href="/guides/">Guides</a><a href="/#faq">Common questions</a>');
  if (now === old) throw new Error("No footer link place in " + file);
  fs.writeFileSync(file, now);
}

const shell = fs.readFileSync("services/cloud-finops/index.html", "utf8").replace(/\r\n/g, "\n");
const footer = shell.match(/<footer class="aics-global-footer"[\s\S]*?<\/footer>/)[0];
const head = (title, desc, url, graph) => {
  let h = shell.slice(0, shell.indexOf("<main>"));
  const full = `${title} | AICloudStrategist`;
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${attr(full)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${attr(desc)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(property="og:title" content=")[^"]*/, `$1${attr(full)}`)
    .replace(/(property="og:description" content=")[^"]*/, `$1${attr(desc)}`)
    .replace(/(property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => ld({ "@context": "https://schema.org", "@graph": graph }));
  return h.replace("</head>", `<link rel="stylesheet" href="/css/guides.css?v=${V}">\n</head>`);
};
const org = { "@type": "Organization", "@id": `${site}/#organization`, name: "AICloudStrategist", url: `${site}/`, logo: { "@type": "ImageObject", url: `${site}/assets/brand/aics-touch-icon.png` } };
const crumbs = (list) => ({ "@type": "BreadcrumbList", itemListElement: list.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) });
const idOf = (s) => text(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const block = (b) => {
  if (typeof b === "string") return `<p>${b}</p>`;
  const [kind, a, c] = b;
  if (kind === "h") return `<h2 id="${idOf(a)}">${a}</h2>`;
  if (kind === "table") return `<div class="gd-table" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${a.map((x) => (x ? `<th scope="col">${x}</th>` : "<td></td>")).join("")}</tr></thead><tbody>${c.map((r) => `<tr>${r.map((x, i) => (i ? `<td${r.length > 2 ? ` data-h="${attr(a[i])}"` : ""}>${x}</td>` : `<th scope="row">${x}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  return `<${kind}>${a.map((x) => `<li>${x}</li>`).join("")}</${kind}>`;
};
const end = (contact, h, p) => `<section class="section ea-final-cta"><div class="container"><div class="ea-final-panel"><div><h2>${h}</h2><p>${p}</p></div><div class="ea-final-action"><a class="btn btn-primary" href="/contact.html${contact ? `?service=${contact}` : ""}">Talk to us for free</a><a class="btn btn-light" href="https://cal.com/contact-ai-cloud-8abdmc/30-min-fit-review" target="_blank" rel="noopener">Book a 30-minute call</a><span>We reply within one business day.</span></div></div></div></section>`;
const page = (h, main) => `${h}<main>\n${main}\n</main>\n<script src="/js/main.js?v=20261227a" defer></script>\n${footer}</body>\n</html>\n`;
const pic = (g) => `--pic:url(${pics[g.slug][0]}?v=2);--at:${pics[g.slug][1]}${pics[g.slug][2] ? `;--fit:${pics[g.slug][2]}` : ""}`;
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const cards = (list, shape = "") => `<ul class="gd-cards ${shape}">${list.map((g) => `<li><a href="/guides/${g.slug}/" style="${pic(g)}"><span><b>${g.h1}</b>${g.card}</span>${arrow}</a></li>`).join("")}</ul>`;

for (const g of guides) {
  const url = `${site}/guides/${g.slug}/`;
  const at = guides.indexOf(g);
  const more = [1, 2, 3].map((n) => guides[(at + n) % guides.length]);
  const graph = [
    { "@type": "Article", "@id": `${url}#article`, headline: text(g.h1), description: g.desc, url, mainEntityOfPage: url, inLanguage: "en", datePublished: day, dateModified: day, image: `${site}/assets/brand/aics-enterprise-ai-og.png`, author: org, publisher: { "@id": org["@id"] }, about: text(g.svcName) },
    crumbs([["Home", `${site}/`], ["Guides", `${site}/guides/`], [text(g.h1), url]]),
    { "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: text(q), acceptedAnswer: { "@type": "Answer", text: text(a) } })) },
  ];
  const main = [
    `<section class="gd-hero" style="${pic(g)}"><div class="container"><p class="gd-back"><a href="/guides/">All guides</a></p><h1>${g.h1}</h1><p class="gd-lead">${g.lead}</p></div></section>`,
    `<section class="section gd-read"><div class="container gd-cols"><article class="gd">`,
    ...g.body.map(block),
    `<h2 id="questions">Common questions</h2><div class="in-faq">${g.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`,
    g.sources.length ? `<h2>Sources</h2><ul class="gd-src">${g.sources.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join("")}</ul>` : "",
    `<p class="gd-date">By AICloudStrategist. Updated <time datetime="${day}">27 December 2026</time>.${g.note ? ` ${g.note}` : ""}</p>`,
    `</article><aside class="gd-side"><nav aria-label="On this page"><h2>On this page</h2><ul>${g.body.filter((b) => b[0] === "h").map(([, h]) => `<li><a href="#${idOf(h)}">${h}</a></li>`).join("")}<li><a href="#questions">Common questions</a></li></ul></nav><p>We can do this with you.<a href="${g.svc}">${g.svcName}</a></p></aside></div></section>`,
    `<section class="section"><div class="container"><h2>Read next</h2>${cards(more, "is-3")}</div></section>`,
    end(g.contact, "Tell us what you are working on.", "The first conversation is free, and you do not need to share private data."),
  ].filter(Boolean).join("\n");
  fs.mkdirSync(`guides/${g.slug}`, { recursive: true });
  fs.writeFileSync(`guides/${g.slug}/index.html`, page(head(g.title, g.desc, url, graph).replace("</head>", `<link rel="preload" as="image" href="${pics[g.slug][0]}?v=2">\n</head>`), main));
}
{
  const url = `${site}/guides/`, desc = "Plain guides on AI, cloud costs, websites, marketing, WhatsApp follow-up, privacy and video ads. Checklists and questions to ask before you pay anyone.";
  const growth = new Set(["whatsapp-lead-follow-up", "dpdp-readiness-checklist", "choose-website-company", "choose-digital-marketing-agency"]);
  const groups = [["Enterprise AI", guides.filter((g) => g.svc.startsWith("/services/") && !growth.has(g.slug)), "Build AI, test it, protect it and know what it costs.", "is-4"], ["Business growth", guides.filter((g) => growth.has(g.slug)), "Get found, reply on time and earn trust.", "is-4"], ["Creative", guides.filter((g) => g.svc === "/ai-creative-studio/"), "Make people stop and look.", "is-1"]];
  if (groups.flatMap((x) => x[1]).length !== guides.length) throw new Error("A guide is missing from the list");
  const words = (s) => s.split(" ").map((w, i) => `<span style="--i:${i}">${w}</span>`).join(" ");
  const filmHero = `<section class="fh fh-33 fh--mid" id="hero"><video data-play-in-view muted loop playsinline preload="metadata" poster="/assets/hero/33.jpg?v=20261227a" src="/assets/hero/33.mp4?v=20261227a" aria-hidden="true" tabindex="-1"></video><div class="fh-in"><div class="fh-title"><p class="fh-name">Guides</p><h1><span class="fh-part">${"Read this before you pay anyone.".split(" ").map((w, i) => `<i><b style="--i:${i}">${w}</b></i>`).join(" ")}</span></h1></div><div class="fh-side"><p class="fh-lead">${words("Short checklists and the questions to ask. Use them with us, with someone else or on your own.")}</p></div></div></section>`;
  const graph = [{ "@type": "CollectionPage", "@id": `${url}#webpage`, url, name: "Guides", description: desc, inLanguage: "en" }, crumbs([["Home", `${site}/`], ["Guides", url]]), { "@type": "ItemList", itemListElement: guides.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: text(g.h1), url: `${url}${g.slug}/` })) }];
  fs.writeFileSync("guides/index.html", page(head("Guides for AI, Cloud Costs and Growth", desc, url, graph), filmHero + groups.map(([h, list, p, shape]) => `\n<section class="section"><div class="container"><div class="gd-head"><h2>${h}</h2><p>${p}</p></div>${cards(list, shape)}</div></section>`).join("") + "\n" + end("", "Did not find your question?", "Ask us. The first conversation is free.")));
}

for (const [dir, s] of Object.entries(services)) {
  const file = `${dir}/index.html`;
  let t = fs.readFileSync(file, "utf8");
  const oldTitle = t.match(/<title>([\s\S]*?)<\/title>/)[1], full = `${s.title} | AICloudStrategist`;
  t = t.split(oldTitle).join(attr(full));
  t = t.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (m, a, json, z) => {
    const j = JSON.parse(json);
    for (const n of j["@graph"]) if (n["@type"] === "Service") Object.assign(n, { serviceType: s.type, areaServed: "Worldwide", provider: { "@type": "Organization", "@id": org["@id"], name: org.name, url: org.url } });
      else if (n["@type"] === "WebPage") n.name = full;
    return a + JSON.stringify(j).replace(/</g, "\\u003c") + z;
  });
  const part = `<!-- about-service --><section class="section gd-about"><div class="container"><div class="gd-split"><div><h2>${s.h}</h2><p class="in-lead">${s.p}</p></div>${cards(s.guides.map((x) => guides.find((g) => g.slug === x)), "is-pair")}</div></div></section><!-- /about-service -->\n`;
  t = t.replace(/<!-- about-service -->[\s\S]*?<!-- \/about-service -->\n/, "");
  const place = t.lastIndexOf('<section class="section ea-final-cta');
  if (place < 0) throw new Error("No last section in " + file);
  t = t.slice(0, place) + part + t.slice(place);
  t = t.replace(/guides\.css\?v=\w+/, `guides.css?v=${V}`);
  if (!t.includes("/css/guides.css")) t = t.replace("</head>", `<link rel="stylesheet" href="/css/guides.css?v=${V}">\n</head>`);
  fs.writeFileSync(file, t);
}

// Home: tell search engines everything the company does.
{
  let t = fs.readFileSync("index.html", "utf8");
  const list = JSON.stringify(Object.values(services).map((s) => s.type));
  t = t.replace(/\n\s*"knowsAbout": \[[^\]]*\],/, "").replace(/(\n\s*)"email": "contact@aicloudstrategist\.com",/, `$1"knowsAbout": ${list},$1"email": "contact@aicloudstrategist.com",`);
  fs.writeFileSync("index.html", t);
}
// AI assistants read this file.
{
  let t = fs.readFileSync("llms.txt", "utf8").replace(/\r\n/g, "\n").replace(/\n## Guides\n[\s\S]*?(?=\n## )/, "").replace(/\n## Which service fits\n[\s\S]*?(?=\n## )/, "");
  const fit = `\n## Which service fits\n\n${Object.entries(services).map(([d, s]) => `- ${s.type}: ${site}/${d}/`).join("\n")}\n`;
  const read = `\n## Guides\n\n${guides.map((g) => `- [${text(g.h1)}](${site}/guides/${g.slug}/): ${g.desc}`).join("\n")}\n`;
  t = t.replace("\n## Company and contact", `${fit}${read}\n## Company and contact`);
  fs.writeFileSync("llms.txt", t);
}
console.log(guides.length, "guides,", Object.keys(services).length, "service pages");
