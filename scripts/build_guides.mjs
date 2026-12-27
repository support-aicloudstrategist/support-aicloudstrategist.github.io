// Writes /guides/ and adds the plain company statement, search titles and guide links to service pages.
// Run from the project root, after build_inner_pages.mjs if that was run: node scripts/build_guides.mjs
import fs from "node:fs";
import { guides, services } from "./guides_content.mjs";
const site = "https://aicloudstrategist.com", V = "20261227b", day = "2026-12-27";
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
const block = (b) => {
  if (typeof b === "string") return `<p>${b}</p>`;
  const [kind, a, c] = b;
  if (kind === "h") return `<h2>${a}</h2>`;
  if (kind === "table") return `<div class="gd-table" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${a.map((x) => (x ? `<th scope="col">${x}</th>` : "<td></td>")).join("")}</tr></thead><tbody>${c.map((r) => `<tr>${r.map((x, i) => (i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  return `<${kind}>${a.map((x) => `<li>${x}</li>`).join("")}</${kind}>`;
};
const end = (contact, h, p) => `<section class="section ea-final-cta"><div class="container"><div class="ea-final-panel"><div><h2>${h}</h2><p>${p}</p></div><div class="ea-final-action"><a class="btn btn-primary" href="/contact.html${contact ? `?service=${contact}` : ""}">Talk to us for free</a><a class="btn btn-light" href="https://cal.com/contact-ai-cloud-8abdmc/30-min-fit-review" target="_blank" rel="noopener">Book a 30-minute call</a><span>We reply within one business day.</span></div></div></div></section>`;
const page = (h, main) => `${h}<main>\n${main}\n</main>\n<script src="/js/main.js?v=20261227a" defer></script>\n${footer}</body>\n</html>\n`;
const hero = (h1, lead, extra = "") => `<section class="conversion-hero ea-hero"><div class="container"><div class="ea-hero-copy">${extra}<h1>${h1}</h1><p class="ea-hero-lead">${lead}</p></div></div></section>`;
const cards = (list) => `<ul class="gd-cards">${list.map((g) => `<li><a href="/guides/${g.slug}/"><b>${g.h1}</b><span>${g.card}</span></a></li>`).join("")}</ul>`;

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
    hero(g.h1, g.lead, `<p class="gd-back"><a href="/guides/">Guides</a></p>`),
    `<section class="section" style="padding-top:0"><div class="container"><article class="in-legal gd">`,
    `<p class="gd-date">By AICloudStrategist. Updated <time datetime="${day}">27 December 2026</time>.</p>`,
    ...g.body.map(block),
    `<h2>Common questions</h2>`, ...g.faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`),
    `<p class="gd-svc">Need a hand with this? See <a href="${g.svc}">${g.svcName}</a>.</p>`,
    g.sources.length ? `<h2>Sources</h2><ul>${g.sources.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join("")}</ul>` : "",
    g.note ? `<p class="gd-date">${g.note}</p>` : "",
    `</article></div></section>`,
    `<section class="section"><div class="container"><h2>More guides</h2>${cards(more)}</div></section>`,
    end(g.contact, "Tell us what you are working on.", "The first conversation is free, and you do not need to share private data."),
  ].filter(Boolean).join("\n");
  fs.mkdirSync(`guides/${g.slug}`, { recursive: true });
  fs.writeFileSync(`guides/${g.slug}/index.html`, page(head(g.title, g.desc, url, graph), main));
}
{
  const url = `${site}/guides/`, desc = "Plain guides on AI, cloud costs, websites, marketing, WhatsApp follow-up, privacy and video ads. Checklists and questions to ask before you pay anyone.";
  const growth = new Set(["whatsapp-lead-follow-up", "dpdp-readiness-checklist", "choose-website-company", "choose-digital-marketing-agency"]);
  const groups = [["Enterprise AI", guides.filter((g) => g.svc.startsWith("/services/") && !growth.has(g.slug))], ["Business growth", guides.filter((g) => growth.has(g.slug))], ["Creative", guides.filter((g) => g.svc === "/ai-creative-studio/")]];
  if (groups.flatMap((x) => x[1]).length !== guides.length) throw new Error("A guide is missing from the list");
  const graph = [{ "@type": "CollectionPage", "@id": `${url}#webpage`, url, name: "Guides", description: desc, inLanguage: "en" }, crumbs([["Home", `${site}/`], ["Guides", url]]), { "@type": "ItemList", itemListElement: guides.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: text(g.h1), url: `${url}${g.slug}/` })) }];
  fs.writeFileSync("guides/index.html", page(head("Guides for AI, Cloud Costs and Growth", desc, url, graph), hero("Read this before you pay anyone.", "Short guides with checklists and the questions to ask. Use them with us, with someone else or on your own.") + groups.map(([h, list]) => `\n<section class="section"><div class="container"><h2>${h}</h2>${cards(list)}</div></section>`).join("") + "\n" + end("", "Did not find your question?", "Ask us. The first conversation is free.")));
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
  const part = `<!-- about-service --><section class="section gd-about"><div class="container"><h2>${s.h}</h2><p class="in-lead">${s.p}</p>${cards(s.guides.map((x) => guides.find((g) => g.slug === x)))}</div></section><!-- /about-service -->\n`;
  t = t.replace(/<!-- about-service -->[\s\S]*?<!-- \/about-service -->\n/, "");
  const place = t.lastIndexOf('<section class="section ea-final-cta');
  if (place < 0) throw new Error("No last section in " + file);
  t = t.slice(0, place) + part + t.slice(place);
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
