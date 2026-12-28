const blockedExact = new Set([
  "/.gitattributes",
  "/.gitignore",
  "/.nojekyll",
  "/_headers",
  "/_redirects",
  "/_routes.json",
  "/CLAUDE.md",
  "/DEPLOYMENT.md",
  "/contact-channels.json",
  "/client-desk",
  "/client-desk.html",
  "/gtm.csv",
  "/prospects.csv",
  "/internal",
  "/internal.html",
  "/js/vapi-config.example.js",
  "/tools/brand_trust_monitor.py",
  "/tools/layman_problem_search_score.py",
]);

const blockedPrefixes = [
  "/.github/",
  "/.hermes/",
  "/.workspace-snapshots/",
  "/.venv/",
  "/docs/",
  "/ops/",
  "/market-research/",
  "/migrations/",
  "/node_modules/",
  "/phase-",
  "/reports/",
  "/scripts/",
  "/seo/",
  "/tests/",
  "/_workspace/",
  "/week1-brief/",
  "/week2-brief/",
  "/preview/",
  "/release/",
  "/assets/audit/",
  "/assets/dpdp-sprint/",
];

// Only these pages are public. Every other page stays in the repository and
// sends visitors to the closest public page.
const livePages = [
  "/", "/services/ai-mlops/", "/services/ai-automation/",
  "/services/cloud-finops/", "/services/cloud-security/", "/services/devops-observability/",
  "/services/website-digital-presence/", "/lead-capture-follow-up/", "/trust-compliance/",
  "/growth-control-os/", "/get-growing/", "/ai-creative-studio/", "/about/", "/contact", "/privacy", "/terms",
  "/guides/",
  "/guides/finops-consultant-or-tool/",
  "/guides/cloud-cogs-for-the-board/",
  "/guides/choose-ai-automation-agency/",
  "/guides/ai-chatbot-testing-checklist/",
  "/guides/ai-agent-security-checklist/",
  "/guides/ai-monitoring-checklist/",
  "/guides/whatsapp-lead-follow-up/",
  "/guides/dpdp-readiness-checklist/",
  "/guides/choose-website-company/",
  "/guides/choose-digital-marketing-agency/",
  "/guides/video-ads-from-product-photos/",
  "/guides/agentic-finops/",
  "/guides/ai-cost-governance/",
  "/guides/ai-automation-singapore/",
  "/guides/reduce-manual-work/",
];
const unlisted = ["/404", "/google6a1149ba27204462"];
const assetPrefixes = ["/assets/", "/css/", "/js/", "/api/", "/cdn-cgi/", "/.well-known/"];
const hiddenSections = [
  "/resources", "/publications", "/case-studies", "/industries", "/downloads", "/demos",
  "/partners", "/packages", "/tools", "/webinars", "/diagnostics", "/trust-assets", "/infographic",
];

// Single pages that are kept in the repository but not shown.
const hiddenPages = new Set([
  "/advisory",
  "/aesthetic-clinics",
  "/ai-automation-agency",
  "/ai-automation-agency-australia",
  "/ai-automation-agency-benelux",
  "/ai-automation-agency-brazil",
  "/ai-automation-agency-canada",
  "/ai-automation-agency-colombia",
  "/ai-automation-agency-europe",
  "/ai-automation-agency-germany",
  "/ai-automation-agency-india",
  "/ai-automation-agency-italy",
  "/ai-automation-agency-mexico",
  "/ai-automation-agency-nordics",
  "/ai-automation-agency-singapore",
  "/ai-automation-agency-south-africa",
  "/ai-automation-agency-spain",
  "/ai-automation-agency-uk",
  "/ai-chatbot-development-services",
  "/ai-cloud-cost-efficiency",
  "/ai-cloud-cost-review",
  "/ai-voice-agents",
  "/appointment-booking-automation-services",
  "/audit",
  "/book",
  "/case-studies",
  "/choose",
  "/cloud-trust-finops",
  "/crm-automation-services",
  "/diagnostics",
  "/dpdp-breach-readiness-checklist",
  "/dpdp-compliance-checklist-india",
  "/dpdp-compliance-consultant-india",
  "/dpdp-compliance-for-d2c-brands",
  "/dpdp-compliance-for-saas-india",
  "/dpdp-consent-flow-checklist",
  "/dpdp-for-clinics",
  "/dpdp-for-diagnostic-labs",
  "/dpdp-readiness-assessment",
  "/dpdp-vendor-register-template",
  "/dpdp-website-compliance-sprint",
  "/factory-website-development-india",
  "/free-business-review",
  "/guarantee",
  "/healthcare-growthos",
  "/healthcare-roi-leakage-calculator",
  "/home-core-growth",
  "/how-we-work",
  "/industries",
  "/lead-follow-up-checklist-india",
  "/lead-leakage-calculator",
  "/local",
  "/local-business-website-india",
  "/operations-automation-sprint",
  "/packages",
  "/partners",
  "/payments",
  "/policykart",
  "/pricing",
  "/products",
  "/resources",
  "/roi-calculator",
  "/small-business-automation-india",
  "/smb-website-checklist-india",
  "/tools",
  "/trust-assets",
  "/trust-security",
  "/website-digital-presence",
  "/website-lead-capture-sprint",
  "/whatsapp-automation-services",
  "/whatsapp-lead-management-india",
  "/whatsapp-link-generator",
  "/workflow-automation-services",
]);

// Addresses from the earlier website and where each one leads now.
const movedPages: Record<string, string> = {
  "/company": "/about/#company",
  "/data-handling": "/about/#data-safety",
  "/request-fit-review": "/contact",
  "/request-fit-review/fit-review-answer-card.json": "/contact",
  "/pricing/pricing-answer-card.json": "/contact",
  "/thank-you": "/contact",
  "/scope-and-limits": "/about/",
  "/llms-full.txt": "/llms.txt",
  "/why": "/#why-aics",
  "/why/engineering": "/services/cloud-finops/",
  "/why/finance": "/services/cloud-finops/",
  "/why/minimize-waste": "/services/cloud-finops/",
  "/aws-cost-optimization": "/services/cloud-finops/",
  "/aws-cost-explorer-alternatives": "/services/cloud-finops/",
  "/cloud-ai-cost-governance-diagnostic": "/guides/ai-cost-governance/",
  "/cloud-waste-triage": "/services/cloud-finops/",
  "/cloudability-alternatives": "/guides/agentic-finops/",
  "/prosperops-alternatives": "/guides/agentic-finops/",
  "/company-details": "/about/",
  "/portfolio": "/",
  "/visibility-methodology": "/growth-control-os/",
  "/why/operations": "/services/devops-observability/",
  "/why/reduce-risk": "/services/cloud-security/",
  "/downloads/sample-cloud-ai-cost-governance-diagnostic.pdf": "/assets/downloads/sample-cloud-ai-cost-report.pdf",
};

const plain = (path: string) => path.replace(/\/index(\.html)?$|\.html$/i, "").replace(/\/$/, "") || "/";
const livePlain = new Set([...livePages, ...unlisted].map(plain));

function hiddenTarget(pathname: string): string | null {
  if (assetPrefixes.some((prefix) => pathname.startsWith(prefix)) && !pathname.endsWith(".html")) return null;
  const path = plain(pathname);
  if (livePlain.has(path)) return null;
  if (Object.prototype.hasOwnProperty.call(movedPages, path)) return movedPages[path];
  const inHiddenSection = hiddenSections.some((section) => path === section || path.startsWith(section + "/"));
  const lastSegment = path.slice(path.lastIndexOf("/") + 1);
  if (!inHiddenSection && lastSegment.includes(".")) return null;
  // Old articles lead to the guide that answers the same question.
  if (/^\/(resources|publications)$/.test(path)) return "/guides/";
  if (/ai-automation-agency-singapore/.test(path)) return "/guides/ai-automation-singapore/";
  if (/agentic.*finops|europe-saas-ai-finops/.test(path)) return "/guides/agentic-finops/";
  if (/ai-cost-governance|llm-gpu|llm-cost|token-cost/.test(path)) return "/guides/ai-cost-governance/";
  if (/manual-work|accounting-bookkeeping-workflow/.test(path)) return "/guides/reduce-manual-work/";
  if (/cloud-cogs/.test(path)) return "/guides/cloud-cogs-for-the-board/";
  if (/ai-finops-(vs|allocation)|cloud-cost-tools|cost-management-tools|before-finops-consultant/.test(path)) return "/guides/finops-consultant-or-tool/";
  if (/^\/resources\/.*whatsapp.*follow-?up/.test(path)) return "/guides/whatsapp-lead-follow-up/";
  if (/dpdp.*(checklist|readiness-assessment|compliance-for|consultant)/.test(path)) return "/guides/dpdp-readiness-checklist/";
  if (/free-business-review|contact|book|audit$|payments|pricing|roi-|calculator/.test(path)) return "/contact";
  if (/finops|cloud-cost|cloud-ai-economics|cost-efficiency|(aws|azure|google-cloud)-bill/.test(path)) return "/services/cloud-finops/";
  if (/dpdp|privacy|trust|gdpr|hipaa|policykart/.test(path)) return "/trust-compliance/";
  if (/whatsapp|lead|crm|follow-up|appointment|missed-call/.test(path)) return "/lead-capture-follow-up/";
  if (/website|local/.test(path)) return "/services/website-digital-presence/";
  if (/ai-automation-agency/.test(path)) return "/services/ai-automation/";
  if (/production-ai/.test(path)) return "/services/ai-mlops/";
  if (/agents|chatbot|voice|workflow|automation/.test(path)) return "/services/ai-automation/";
  if (inHiddenSection || hiddenPages.has(path) || path === "/services" || path.startsWith("/services/")) return "/#what-we-do";
  return null;
}

function canonicalizePathname(pathname: string): string | null {
  let decoded = pathname;

  try {
    // Cloudflare's asset resolver decodes paths after middleware. Mirror that
    // behavior so encoded and double-encoded names cannot bypass the denylist.
    for (let pass = 0; pass < 4; pass += 1) {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    }
  } catch {
    return null;
  }

  decoded = decoded.replace(/\\/g, "/").replace(/\/{2,}/g, "/");

  const segments: string[] = [];
  for (const segment of decoded.split("/")) {
    if (!segment || segment === ".") continue;
    if (segment === "..") {
      segments.pop();
      continue;
    }
    segments.push(segment);
  }

  return `/${segments.join("/")}`;
}

const blockedLower = new Set([...blockedExact].map((path) => path.toLowerCase()));

function isBlockedPath(asked: string): boolean {
  // Compare in lower case, so /SCRIPTS/ is refused like /scripts/.
  const pathname = asked.toLowerCase();
  // Files and folders that start with a dot are never public, except /.well-known/.
  if (/\/\.(?!well-known(\/|$))/.test(pathname)) return true;
  if (blockedLower.has(pathname) || /\.(md|py|csv\.bak)$/i.test(pathname)) return true;
  if (/^\/[^/]+\.json$/i.test(pathname) || pathname.startsWith("/functions") || pathname.startsWith("/.wrangler")) return true;

  return blockedPrefixes.some((prefix) => {
    if (prefix.endsWith("/")) {
      return pathname === prefix.slice(0, -1) || pathname.startsWith(prefix);
    }
    return pathname.startsWith(prefix);
  });
}

export const onRequest: PagesFunction = async (context) => {
  const pathname = canonicalizePathname(new URL(context.request.url).pathname);
  const blocked = pathname === null || isBlockedPath(pathname);

  if (blocked) {
    return new Response("Not Found", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    });
  }

  const method = context.request.method;
  const target = method === "GET" || method === "HEAD" ? hiddenTarget(pathname as string) : null;
  // 301 tells search engines the page has moved for good. Browsers keep it for an hour only.
  if (target) {
    return new Response(null, { status: 301, headers: { Location: target, "Cache-Control": "public, max-age=3600" } });
  }

  // An older page is stored as about.html. Always show the current one.
  const asked = new URL(context.request.url).pathname;
  if (asked === "/about" || asked === "/about.html") {
    return new Response(null, { status: 301, headers: { Location: "/about/", "Cache-Control": "public, max-age=3600" } });
  }

  // Publishing rebuilds sitemap.xml from every stored page, so list only the public ones here.
  if (pathname === "/sitemap.xml") {
    const rows = livePages.map((page) => `  <url><loc>https://aicloudstrategist.com${page}</loc><lastmod>2026-12-27</lastmod></url>`);
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows.join("")}
</urlset>
`, {
      headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" },
    });
  }

  const response = await context.next();
  // These two files have no extension, so state their type or browsers download them.
  if ((pathname === "/privacy" || pathname === "/terms") && response.ok) {
    const page = new Response(response.body, response);
    page.headers.set("Content-Type", "text/html; charset=utf-8");
    return page;
  }
  return response;
};
