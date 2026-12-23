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
  "/gtm.csv",
  "/prospects.csv",
  "/internal",
  "/internal.html",
  "/tools/brand_trust_monitor.py",
  "/tools/layman_problem_search_score.py",
]);

const blockedPrefixes = [
  "/.github/",
  "/.hermes/",
  "/.workspace-snapshots/",
  "/.venv/",
  "/docs/",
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
];

const indexableExact = new Set([
  "/",
  "/about",
  "/pricing",
  "/services",
  "/request-fit-review",
  "/resources",
  "/resources/what-is-cloud-cost-ownership",
  "/resources/cloud-ai-cost-governance-before-you-cut",
  "/resources/ai-cost-governance-diagnostic",
  "/resources/why-fixed-fee-diagnostics-beat-savings-share",
  "/resources/how-to-read-a-cloud-bill",
  "/resources/sample-diagnostic-deliverable",
  "/resources/gpu-and-llm-inference-cost-governance",
  "/resources/ai-agent-and-cloud-automation-cost-checklist",
  "/resources/ai-automation-for-small-business-owner-path",
  "/resources/ai-automation-tool-comparison-owner-path",
  "/resources/global-customer-support-ticket-backlog-vs-helpdesk-ai-chatbot-comparison",
  "/resources/ai-meeting-action-gate",
  "/resources/ai-tool-buying-proof-checklist",
  "/resources/business-not-getting-enough-leads-owner-path",
  "/resources/demo-ai-support-backlog-audit",
  "/resources/europe-healthcare-ai-procurement-evidence-room",
  "/resources/europe-healthtech-ai-supplier-incident-evidence-checklist",
  "/resources/europe-healthtech-ai-vendor-security-questionnaire",
  "/resources/gcc-clinic-ai-trust-patient-growth-map",
  "/resources/india-ivf-fertility-missed-patient-calls-vs-crm-ai-receptionist-comparison",
  "/resources/invoice-processing-taking-too-long-owner-path",
  "/resources/manual-work-taking-too-long-owner-path",
  "/resources/india-dpdp-clinic-lab-owner-path",
  "/resources/clinic-not-getting-patients-owner-path",
  "/resources/missed-patient-calls-owner-path",
  "/resources/europe-healthtech-ai-trust-finops-consideration-map",
  "/resources/europe-healthtech-ai-trust-finops-readiness-map",
  "/resources/north-america-healthtech-ai-trust-finops-submission-gate",
  "/resources/australia-nz-healthcare-ai-trust-patient-growth-map",
  "/resources/australia-nz-clinic-ai-trust-buyer-checklist",
  "/resources/singapore-private-clinic-pdpa-patient-follow-up-checklist",
  "/resources/whatsapp-lead-follow-up-owner-path",
  "/resources/cloud-bill-spike-triage",
  "/resources/cloud-cost-out-of-control-owner-path",
  "/publications/2026-12-07/",
  "/publications/2026-12-07/unexpected-cloud-cost-triage",
  "/publications/2026-12-07/unexpected-cloud-cost-triage.html",
  "/publications/2026-12-17/",
  "/publications/2026-12-17/ai-data-boundary-map",
  "/publications/2026-12-17/ai-data-boundary-map.html",
  "/publications/2026-12-18/",
  "/publications/2026-12-18/ai-workflow-rollback-plan",
  "/publications/2026-12-18/ai-workflow-rollback-plan.html",
  "/publications/2026-12-22/",
  "/publications/2026-12-22/ai-automation-decision-log",
  "/publications/2026-12-22/ai-automation-decision-log.html",
  "/publications/2026-12-23/",
  "/publications/2026-12-23/ai-vendor-pilot-scorecard",
  "/publications/2026-12-23/ai-vendor-pilot-scorecard.html",
  "/why",
  "/why/finance",
  "/why/engineering",
  "/why/operations",
  "/why/minimize-waste",
  "/why/reduce-risk",
  "/how-we-work",
  "/data-handling",
  "/scope-and-limits",
  "/company",
  "/privacy",
  "/terms",
  "/publications/2026-11-25/",
  "/publications/2026-11-25/recurring-report-automation-handoff",
  "/publications/2026-11-25/recurring-report-automation-handoff.html",
  "/publications/2026-12-06/",
  "/publications/2026-12-06/ai-workflow-exception-register",
  "/publications/2026-12-06/ai-workflow-exception-register.html",
  "/40e44a58612d3ad782ec35d292fa20ce.txt",
]);

const publicationIndexHtml = "<!doctype html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>AICloudStrategist publications — 2026-12-18</title><meta name='description' content='AICloudStrategist safe educational publication for 2026-12-18.'><link rel='canonical' href='https://aicloudstrategist.com/publications/2026-12-18/'><meta name='robots' content='index,follow'></head><body><main><h1>AICloudStrategist publications — 2026-12-18</h1><ul><li><a href='ai-workflow-rollback-plan.html'>AI Workflow Rollback Plan: 6 Checks Before an Automation Goes Live</a></li></ul></main></body></html>";
const currentPublicationIndexHtml = "<!doctype html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>AICloudStrategist publications — 2026-12-22</title><meta name='description' content='AICloudStrategist safe educational publication for 2026-12-22.'><link rel='canonical' href='https://aicloudstrategist.com/publications/2026-12-22/'><meta name='robots' content='index,follow'></head><body><main><h1>AICloudStrategist publications — 2026-12-22</h1><ul><li><a href='ai-automation-decision-log.html'>AI Automation Decision Log: 6 Fields That Make Human Oversight Traceable</a> (<a href='ai-automation-decision-log.png'>PNG</a> · <a href='ai-automation-decision-log.svg'>SVG</a> · <a href='ai-automation-decision-log-answer-card.json'>machine-readable answer card</a>)</li></ul></main></body></html>";
const latestPublicationIndexHtml = "<!doctype html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>AICloudStrategist publications — 2026-12-23</title><meta name='description' content='AICloudStrategist safe educational publication for 2026-12-23.'><link rel='canonical' href='https://aicloudstrategist.com/publications/2026-12-23/'><meta name='robots' content='index,follow'></head><body><main><h1>AICloudStrategist publications — 2026-12-23</h1><ul><li><strong>Evening:</strong> <a href='ai-vendor-pilot-scorecard.html'>AI Vendor Pilot Scorecard: 6 Evidence Checks Before You Scale</a> (<a href='ai-vendor-pilot-scorecard.png'>PNG</a> · <a href='ai-vendor-pilot-scorecard.svg'>SVG</a> · <a href='ai-vendor-pilot-scorecard-answer-card.json'>machine-readable answer card</a>)</li></ul><p>Ready to scope one workflow? <a href='https://aicloudstrategist.com/request-fit-review/?source=ai-vendor-pilot-scorecard-publication-index'>Book a free fit review</a> or <a href='https://aicloudstrategist.com/pricing/?source=ai-vendor-pilot-scorecard-publication-index#fixed-scope-diagnostics'>see diagnostic pricing</a>.</p><p>Educational operating guidance only; no customer outcome, certification, ranking, savings, ROI or guarantee is claimed.</p></main></body></html>";

/** Private HTML routes served with noindex (token-gated dashboards, etc.). */
const privateExact = new Set(["/analytics"]);

const legacyRedirects = new Map<string, string>([
  ["/index.html", "/"],
  ["/about.html", "/about/"],
  ["/resources.html", "/resources/"],
  ["/privacy.html", "/privacy"],
  ["/terms.html", "/terms"],
  ["/pricing.html", "/pricing/"],
  ["/contact", "/request-fit-review/"],
  ["/contact.html", "/request-fit-review/"],
  ["/book", "/request-fit-review/"],
  ["/book.html", "/request-fit-review/"],
  ["/free-business-review", "/request-fit-review/"],
  ["/free-business-review.html", "/request-fit-review/"],
  ["/services/cloud-ai-economics", "/services/"],
  ["/services/cloud-finops", "/services/"],
  ["/cloud-trust-finops", "/services/"],
  ["/cloud-ai-cost-governance-diagnostic", "/services/"],
  ["/cloud-cost-optimization", "/services/"],
  ["/finops-consulting", "/services/"],
  ["/reduce-cloud-spend", "/services/"],
  ["/aws-cost-optimization", "/services/"],
  ["/azure-cost-optimization", "/services/"],
  ["/gcp-cost-optimization", "/services/"],
  ["/kubernetes-cost-optimization", "/services/"],
  ["/gpu-ai-cost-optimization", "/services/"],
  ["/cloud-cost-audit", "/services/"],
  ["/cloud-cost-governance", "/services/"],
  ["/hi/cloud-cost-optimization", "/services/"],
  ["/resources/cloud-ai-economics-decision-pack", "/services/"],
  ["/trust-data-handling", "/data-handling/"],
  ["/company-details", "/company/"],
  ["/cloud-cost", "/services/"],
  ["/finops", "/services/"],
  ["/ai-cloud-cost-review", "/services/"],
  ["/ai-cloud-cost-efficiency", "/services/"],
  ["/portfolio/cloud-ai-economics-sample", "/services/"],
  ["/resources/ai-cost-savings-claim-boundary-worksheet", "/services/"],
  ["/resources/global-ai-agent-cost-overrun-owner-evidence-checklist", "/services/"],
  ["/resources/global-enterprise-ai-cost-anomaly-approval-runbook", "/services/"],
  ["/resources/kubernetes-namespace-cost-owner-dashboard-demo", "/services/"],
  ["/cloud-waste-reduction", "/services/"],
  ["/cloud-bill-shock", "/services/"],
  ["/cloud-overspending", "/services/"],
  ["/cloud-rightsizing", "/services/"],
  ["/cloud-tco", "/services/"],
  ["/multi-cloud-cost-management", "/services/"],
  ["/cloud-financial-management", "/services/"],
  ["/cloud-showback", "/services/"],
  ["/cloud-chargeback", "/services/"],
  ["/cloud-tagging-strategy", "/services/"],
  ["/cloud-cost-allocation", "/services/"],
  ["/cloud-spend-analysis", "/services/"],
  ["/cloud-anomaly-detection", "/services/"],
  ["/cloud-cost-monitoring", "/services/"],
  ["/reduce-aws-bill", "/services/"],
  ["/cut-azure-spend", "/services/"],
  ["/gcp-cost-savings", "/services/"],
  ["/container-cost-optimization", "/services/"],
  ["/serverless-cost-optimization", "/services/"],
  ["/ai-infrastructure-cost", "/services/"],
  ["/llm-cost-optimization", "/services/"],
  ["/advisory", "/services/"],
  ["/advisory.html", "/services/"],
  ["/case-studies", "/resources/sample-diagnostic-deliverable/"],
  ["/services/production-ai-readiness", "/services/"],
  ["/ai-automation-agency", "/services/"],
  ["/resources/europe-saas-ai-finops-vs-cloud-cost-tools-comparison", "/resources/why-fixed-fee-diagnostics-beat-savings-share/"],
  ["/resources/dpdp-compliance-checklist-dental-clinics-india", "/resources/"],
  ["/resources/global-b2b-saas-trial-to-paid-conversion-follow-up-evidence-checklist", "/resources/"],
  ["/resources/india-coaching-centre-admission-follow-up-checklist", "/resources/"],
  ["/resources/italy-whatsapp-crm-ai-automation-diagnostic-package", "/resources/"],
  // Buyer-POV cleanup: retire SMB / WhatsApp / DPDP / automation package lanes
  ["/small-business-automation-india", "/services/"],
  ["/small-business-automation-india.html", "/services/"],
  ["/industries", "/services/"],
  ["/industries.html", "/services/"],
  ["/growth-control-os", "/services/"],
  ["/healthcare-enquiry-leakage-scorecard", "/services/"],
  ["/whatsapp-link-generator", "/services/"],
  ["/whatsapp-link-generator.html", "/services/"],
  ["/whatsapp-lead-management-india", "/services/"],
  ["/whatsapp-lead-management-india.html", "/services/"],
  ["/dpdp-website-compliance-sprint", "/services/"],
  ["/dpdp-website-compliance-sprint.html", "/services/"],
  ["/dpdp-vendor-register-template", "/services/"],
  ["/dpdp-vendor-register-template.html", "/services/"],
  ["/dpdp-readiness-assessment", "/services/"],
  ["/dpdp-readiness-assessment.html", "/services/"],
  ["/dpdp-consent-flow-checklist", "/services/"],
  ["/dpdp-consent-flow-checklist.html", "/services/"],
  ["/dpdp-compliance-for-saas-india", "/services/"],
  ["/dpdp-compliance-for-saas-india.html", "/services/"],
  ["/dpdp-compliance-for-d2c-brands", "/services/"],
  ["/dpdp-compliance-for-d2c-brands.html", "/services/"],
  ["/dpdp-compliance-consultant-india", "/services/"],
  ["/dpdp-compliance-consultant-india.html", "/services/"],
  ["/dpdp-compliance-checklist-india", "/services/"],
  ["/dpdp-compliance-checklist-india.html", "/services/"],
  ["/dpdp-breach-readiness-checklist", "/services/"],
  ["/dpdp-breach-readiness-checklist.html", "/services/"],
  ["/operations-automation-sprint", "/services/"],
  ["/operations-automation-sprint.html", "/services/"],
  ["/website-lead-capture-sprint", "/request-fit-review/"],
  ["/website-lead-capture-sprint.html", "/request-fit-review/"],
  ["/audit", "/request-fit-review/"],
  ["/audit.html", "/request-fit-review/"],
  ["/guarantee", "/scope-and-limits/"],
  ["/guarantee.html", "/scope-and-limits/"],
  ["/local-business-website-india", "/services/"],
  ["/local-business-website-india.html", "/services/"],
  ["/factory-website-development-india", "/services/"],
  ["/factory-website-development-india.html", "/services/"],
  ["/lead-follow-up-checklist-india", "/services/"],
  ["/lead-follow-up-checklist-india.html", "/services/"],
  ["/lead-leakage-calculator", "/services/"],
  ["/lead-leakage-calculator.html", "/services/"],
  ["/smb-website-checklist-india", "/services/"],
  ["/smb-website-checklist-india.html", "/services/"],
  ["/products", "/services/"],
  ["/products.html", "/services/"],
  ["/policykart", "/services/"],
  ["/policykart.html", "/services/"],
  ["/client-desk", "/request-fit-review/"],
  ["/client-desk.html", "/request-fit-review/"],
  ["/ai-creative-studio", "/services/"],
  ["/webinars/dpdp-for-clinics-2026", "/services/"],
  ["/local", "/services/"],
  ["/local.html", "/services/"],
  ["/payments", "/request-fit-review/"],
  ["/payments.html", "/request-fit-review/"],
  ["/demos/clinic-growthos-dashboard", "/services/"],
  // Day7 legacy retire: off-offer resources → diagnostic hub or home
  ["/resources/cloud-cost-owner-path", "/resources/ai-cost-governance-diagnostic/"],
  ["/resources/customer-problem-search/aws-cloud-bill-too-high", "/resources/how-to-read-a-cloud-bill/"],
  ["/resources/customer-problem-search", "/resources/"],
  ["/resources/brand-trust-monitoring", "/"],
  ["/resources/ai-automation-vs-msp-vs-in-house", "/resources/"],
  ["/resources/ai-tool-pilot-brief", "/resources/"],
  ["/resources/ai-workflow-auto-act-or-ask-first", "/resources/"],

  ["/resources/global-whatsapp-lead-follow-up-vs-crm-automation-comparison", "/"],
  ["/resources/small-business-ai-automation-owner-path", "/"],
  ["/resources/manual-work-automation-owner-path", "/"],
  ["/resources/manual-data-entry-owner-path", "/"],
  ["/resources/saas-exit-readiness-owner-path", "/"],


  ["/resources/europe-healthtech-procurement-response-readiness-checklist", "/"],
  ["/resources/india-healthcare-dpdp-patient-growthos-owner-path", "/"],
  ["/resources/uae-healthcare-ai-pilot-readiness-owner-path", "/"],
  ["/resources/middle-east-healthcare-growthos-cloud-trust-readiness-map", "/"],
  ["/resources/middle-east-healthcare-vendor-evidence-checklist", "/"],
  ["/resources/singapore-clinic-pdpa-cloud-trust-finops-intake", "/"],

  ["/resources/ivf-clinic-lead-leakage-owner-map", "/"],
  ["/publications/2026-11-19", "/resources/"],
  ["/publications/2026-11-20", "/resources/"],
  ["/publications/2026-11-21", "/resources/"],
  ["/publications/2026-11-23", "/resources/"],
  ["/publications/2026-11-24", "/resources/"],

]);

const legacyPrefixRedirects: Array<[string, string]> = [
  ["/services/cloud-ai-economics/", "/services/"],
  ["/services/cloud-finops/", "/services/"],
  ["/services/production-ai-readiness/", "/services/"],
  ["/ai-automation-agency-", "/services/"],
  ["/ai-automation-agency/", "/services/"],
  ["/case-studies/", "/resources/sample-diagnostic-deliverable/"],
  ["/advisory/", "/services/"],
  ["/resources/europe-saas-ai-finops-vs-cloud-cost-tools-comparison/", "/resources/why-fixed-fee-diagnostics-beat-savings-share/"],
  ["/resources/dpdp-compliance-checklist-dental-clinics-india/", "/resources/"],
  ["/resources/global-b2b-saas-trial-to-paid-conversion-follow-up-evidence-checklist/", "/resources/"],
  ["/resources/india-coaching-centre-admission-follow-up-checklist/", "/resources/"],
  ["/resources/italy-whatsapp-crm-ai-automation-diagnostic-package/", "/resources/"],
  ["/cloud-ai-cost-governance-diagnostic/", "/services/"],
  ["/cloud-cost-optimization/", "/services/"],
  ["/finops-consulting/", "/services/"],
  ["/reduce-cloud-spend/", "/services/"],
  ["/aws-cost-optimization/", "/services/"],
  ["/azure-cost-optimization/", "/services/"],
  ["/gcp-cost-optimization/", "/services/"],
  ["/kubernetes-cost-optimization/", "/services/"],
  ["/gpu-ai-cost-optimization/", "/services/"],
  ["/cloud-cost-audit/", "/services/"],
  ["/cloud-cost-governance/", "/services/"],
  ["/hi/", "/services/"],
  ["/trust-data-handling/", "/data-handling/"],
  ["/company-details/", "/company/"],
  ["/cloud-cost/", "/services/"],
  ["/finops/", "/services/"],
  ["/book/", "/request-fit-review/"],
  ["/free-business-review/", "/request-fit-review/"],
  ["/industries/", "/services/"],
  ["/small-business-automation-india/", "/services/"],
  ["/growth-control-os/", "/services/"],
  ["/whatsapp-link-generator/", "/services/"],
  ["/whatsapp-lead-management-india/", "/services/"],
  ["/dpdp-website-compliance-sprint/", "/services/"],
  ["/dpdp-vendor-register-template/", "/services/"],
  ["/dpdp-readiness-assessment/", "/services/"],
  ["/dpdp-consent-flow-checklist/", "/services/"],
  ["/dpdp-compliance-for-saas-india/", "/services/"],
  ["/dpdp-compliance-for-d2c-brands/", "/services/"],
  ["/dpdp-compliance-consultant-india/", "/services/"],
  ["/dpdp-compliance-checklist-india/", "/services/"],
  ["/dpdp-breach-readiness-checklist/", "/services/"],
  ["/operations-automation-sprint/", "/services/"],
  ["/website-lead-capture-sprint/", "/request-fit-review/"],
  ["/audit/", "/request-fit-review/"],
  ["/guarantee/", "/scope-and-limits/"],
  ["/local-business-website-india/", "/services/"],
  ["/factory-website-development-india/", "/services/"],
  ["/lead-follow-up-checklist-india/", "/services/"],
  ["/lead-leakage-calculator/", "/services/"],
  ["/smb-website-checklist-india/", "/services/"],
  ["/products/", "/services/"],
  ["/policykart/", "/services/"],
  ["/client-desk/", "/request-fit-review/"],
  ["/ai-creative-studio/", "/services/"],
  ["/webinars/dpdp-for-clinics-2026/", "/services/"],
  ["/local/", "/services/"],
  ["/payments/", "/request-fit-review/"],
  ["/demos/clinic-growthos-dashboard/", "/services/"],
  ["/resources/cloud-cost-owner-path/", "/resources/ai-cost-governance-diagnostic/"],
  ["/resources/customer-problem-search/", "/resources/"],
  ["/resources/brand-trust-monitoring/", "/"],
  ["/resources/ai-automation-vs-msp-vs-in-house/", "/resources/"],
  ["/resources/ai-tool-pilot-brief/", "/resources/"],
  ["/resources/ai-workflow-auto-act-or-ask-first/", "/resources/"],
  ["/resources/whatsapp-lead-follow-up-owner-path/", "/"],
  ["/resources/global-whatsapp-lead-follow-up-vs-crm-automation-comparison/", "/"],
  ["/resources/small-business-ai-automation-owner-path/", "/"],
  ["/resources/manual-work-automation-owner-path/", "/"],
  ["/resources/manual-data-entry-owner-path/", "/"],
  ["/resources/saas-exit-readiness-owner-path/", "/"],
  ["/resources/australia-nz-clinic-patient-growthos-readiness-checklist/", "/"],
  ["/resources/europe-healthtech-ai-trust-finops-readiness-map/", "/"],
  ["/resources/europe-healthtech-procurement-response-readiness-checklist/", "/"],
  ["/resources/india-healthcare-dpdp-patient-growthos-owner-path/", "/"],
  ["/resources/uae-healthcare-ai-pilot-readiness-owner-path/", "/"],
  ["/resources/middle-east-healthcare-growthos-cloud-trust-readiness-map/", "/"],
  ["/resources/middle-east-healthcare-vendor-evidence-checklist/", "/"],
  ["/resources/singapore-clinic-pdpa-cloud-trust-finops-intake/", "/"],
  ["/resources/ivf-clinic-lead-leakage-owner-map/", "/"],

];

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

function isBlockedPath(pathname: string): boolean {
  if (blockedExact.has(pathname)) return true;

  return blockedPrefixes.some((prefix) => {
    if (prefix.endsWith("/")) {
      return pathname === prefix.slice(0, -1) || pathname.startsWith(prefix);
    }
    return pathname.startsWith(prefix);
  });
}

/** Geo display currency from Cloudflare edge country. India → INR fee band; all others → USD.
 * Optional `?geo=US` / `?geo=IN` (or any ISO country) overrides CF-IPCountry for QA; not for SEO. */
function geoCurrency(request: Request): { country: string; currency: "INR" | "USD" } {
  const url = new URL(request.url);
  const geoParam = (url.searchParams.get("geo") || "").toUpperCase();
  const cfCountry = (request.headers.get("CF-IPCountry") || "").toUpperCase();
  const country = (geoParam || cfCountry || "XX").replace(/[^A-Z]/g, "").slice(0, 2) || "XX";
  const currency = country === "IN" ? "INR" : "USD";
  return { country, currency };
}

function withGeoHeaders(headers: Headers, geo: { country: string; currency: "INR" | "USD" }): Headers {
  const next = new Headers(headers);
  // Personalized currency must not be shared across countries at the edge.
  next.set("Cache-Control", "private, no-store");
  next.set("Set-Cookie", `aics_currency=${geo.currency}; Path=/; Max-Age=86400; SameSite=Lax`);
  next.set("X-AICS-Currency", geo.currency);
  next.set("X-AICS-Country", geo.country);
  next.append("Vary", "CF-IPCountry");
  return next;
}

const GA4_MEASUREMENT_ID = "G-5F6Y7JZFB5";

function injectGeoScript(response: Response, geo: { country: string; currency: "INR" | "USD" }, headers: Headers): Response {
  const payload = JSON.stringify(geo).replace(/</g, "\\u003c");
  let sawGaTag = false;
  const transformed = new HTMLRewriter()
    .on('script[src*="googletagmanager.com/gtag/js"]', {
      element() {
        sawGaTag = true;
      },
    })
    .on("head", {
      element(element) {
        element.append(
          `<script>window.__AICS_GEO__=${payload};</script>`,
          { html: true },
        );
        element.onEndTag((endTag) => {
          if (!sawGaTag) {
            endTag.before(
              `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.__AICS_GA4_INITIALIZED__=true;gtag('js',new Date());gtag('config','${GA4_MEASUREMENT_ID}',{transport_type:'beacon'});</script>`,
              { html: true },
            );
          }
        });
      },
    })
    .transform(response);

  return new Response(transformed.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/** Canonical public sitemap. Served from middleware so a stuck static/edge copy cannot pin 7 URLs. */
const sitemapEntries: Array<{ loc: string; lastmod: string }> = [
  { loc: "/", lastmod: "2026-12-02" },
  { loc: "/services/", lastmod: "2026-12-02" },
  { loc: "/pricing/", lastmod: "2026-12-17" },
  { loc: "/request-fit-review/", lastmod: "2026-12-17" },
  { loc: "/why/", lastmod: "2026-12-02" },
  { loc: "/why/finance/", lastmod: "2026-12-02" },
  { loc: "/why/engineering/", lastmod: "2026-12-02" },
  { loc: "/why/operations/", lastmod: "2026-12-02" },
  { loc: "/why/minimize-waste/", lastmod: "2026-12-02" },
  { loc: "/why/reduce-risk/", lastmod: "2026-12-02" },
  { loc: "/resources/", lastmod: "2026-12-02" },
  { loc: "/resources/cloud-ai-cost-governance-before-you-cut/", lastmod: "2026-12-02" },
  { loc: "/resources/ai-cost-governance-diagnostic/", lastmod: "2026-12-02" },
  { loc: "/resources/what-is-cloud-cost-ownership/", lastmod: "2026-12-02" },
  { loc: "/resources/why-fixed-fee-diagnostics-beat-savings-share/", lastmod: "2026-12-02" },
  { loc: "/resources/how-to-read-a-cloud-bill/", lastmod: "2026-12-02" },
  { loc: "/resources/sample-diagnostic-deliverable/", lastmod: "2026-12-02" },
  { loc: "/resources/gpu-and-llm-inference-cost-governance/", lastmod: "2026-12-02" },
  { loc: "/resources/ai-agent-and-cloud-automation-cost-checklist/", lastmod: "2026-12-02" },
  { loc: "/resources/ai-automation-for-small-business-owner-path/", lastmod: "2026-12-06" },
  { loc: "/resources/ai-automation-tool-comparison-owner-path/", lastmod: "2026-12-06" },
  { loc: "/resources/europe-healthtech-ai-trust-finops-consideration-map/", lastmod: "2026-12-06" },
  { loc: "/resources/europe-healthtech-ai-trust-finops-readiness-map/", lastmod: "2026-12-07" },
  { loc: "/resources/clinic-not-getting-patients-owner-path/", lastmod: "2026-12-18" },
  { loc: "/resources/north-america-healthtech-ai-trust-finops-submission-gate/", lastmod: "2026-12-22" },
  { loc: "/resources/north-america-healthtech-ai-trust-finops-submission-gate/north-america-healthtech-ai-pilot-readiness-scorecard.json", lastmod: "2026-12-22" },  { loc: "/resources/ai-automation-tool-comparison-owner-path/", lastmod: "2026-12-07" },
  { loc: "/resources/australia-nz-healthcare-ai-trust-patient-growth-map/", lastmod: "2026-12-07" },
  { loc: "/resources/invoice-processing-taking-too-long-owner-path/", lastmod: "2026-12-17" },
  { loc: "/resources/india-dpdp-clinic-lab-owner-path/", lastmod: "2026-12-18" },
  { loc: "/resources/whatsapp-lead-follow-up-owner-path/", lastmod: "2026-12-18" },
  { loc: "/resources/cloud-cost-out-of-control-owner-path/", lastmod: "2026-12-18" },
  { loc: "/resources/australia-nz-clinic-ai-trust-buyer-checklist/", lastmod: "2026-12-07" },
  { loc: "/resources/singapore-private-clinic-pdpa-patient-follow-up-checklist/", lastmod: "2026-12-07" },
  { loc: "/resources/global-customer-support-ticket-backlog-vs-helpdesk-ai-chatbot-comparison/", lastmod: "2026-12-07" },
  { loc: "/resources/ai-meeting-action-gate/", lastmod: "2026-12-23" },
  { loc: "/resources/missed-patient-calls-owner-path/", lastmod: "2026-12-23" },
  { loc: "/resources/missed-patient-calls-owner-path/missed-patient-calls-owner-path-answer-card.json", lastmod: "2026-12-23" },
  { loc: "/resources/missed-patient-calls-owner-path/missed-patient-calls-next-move-comparison-card.json", lastmod: "2026-12-23" },
  { loc: "/resources/missed-patient-calls-owner-path/missed-patient-calls-evidence-checklist.json", lastmod: "2026-12-23" },
  { loc: "/resources/missed-patient-calls-owner-path/missed-patient-calls-owner-path.svg", lastmod: "2026-12-22" },
  { loc: "/resources/ai-tool-buying-proof-checklist/", lastmod: "2026-12-08" },
  { loc: "/resources/business-not-getting-enough-leads-owner-path/", lastmod: "2026-12-09" },
  { loc: "/resources/demo-ai-support-backlog-audit/", lastmod: "2026-12-10" },
  { loc: "/resources/europe-healthcare-ai-procurement-evidence-room/", lastmod: "2026-12-07" },
  { loc: "/resources/europe-healthtech-ai-supplier-incident-evidence-checklist/", lastmod: "2026-12-08" },
  { loc: "/resources/europe-healthtech-ai-vendor-security-questionnaire/", lastmod: "2026-12-09" },
  { loc: "/resources/gcc-clinic-ai-trust-patient-growth-map/", lastmod: "2026-12-08" },
  { loc: "/resources/india-ivf-fertility-missed-patient-calls-vs-crm-ai-receptionist-comparison/", lastmod: "2026-12-07" },
  { loc: "/about/", lastmod: "2026-12-02" },
  { loc: "/how-we-work/", lastmod: "2026-12-02" },
  { loc: "/data-handling/", lastmod: "2026-12-02" },
  { loc: "/scope-and-limits/", lastmod: "2026-12-02" },
  { loc: "/company/", lastmod: "2026-12-02" },
  { loc: "/privacy", lastmod: "2026-11-19" },
  { loc: "/terms", lastmod: "2026-11-19" },
  { loc: "/publications/2026-11-25/recurring-report-automation-handoff.html", lastmod: "2026-11-25" },
  { loc: "/publications/2026-11-25/recurring-report-automation-handoff.png", lastmod: "2026-11-25" },
  { loc: "/publications/2026-11-25/recurring-report-automation-handoff.svg", lastmod: "2026-11-25" },
  { loc: "/publications/2026-11-25/recurring-report-automation-handoff.csv", lastmod: "2026-11-25" },
  { loc: "/publications/2026-11-25/recurring-report-automation-handoff-answer-card.json", lastmod: "2026-11-25" },
  { loc: "/publications/2026-12-06/ai-workflow-exception-register.html", lastmod: "2026-12-06" },
  { loc: "/publications/2026-12-06/ai-workflow-exception-register.png", lastmod: "2026-12-06" },
  { loc: "/publications/2026-12-06/ai-workflow-exception-register.svg", lastmod: "2026-12-06" },
  { loc: "/publications/2026-12-06/ai-workflow-exception-register.csv", lastmod: "2026-12-06" },
  { loc: "/publications/2026-12-06/ai-workflow-exception-register-answer-card.json", lastmod: "2026-12-06" },
  { loc: "/publications/2026-12-06/ai-workflow-exception-register-proof-boundary.json", lastmod: "2026-12-06" },
  { loc: "/publications/2026-12-17/ai-data-boundary-map.html", lastmod: "2026-12-17" },
  { loc: "/publications/2026-12-17/ai-data-boundary-map.png", lastmod: "2026-12-17" },
  { loc: "/publications/2026-12-17/ai-data-boundary-map.svg", lastmod: "2026-12-17" },
  { loc: "/publications/2026-12-18/ai-workflow-rollback-plan.html", lastmod: "2026-12-18" },
  { loc: "/publications/2026-12-18/ai-workflow-rollback-plan.png", lastmod: "2026-12-18" },
  { loc: "/publications/2026-12-18/ai-workflow-rollback-plan.svg", lastmod: "2026-12-18" },
  { loc: "/publications/2026-12-18/ai-workflow-rollback-plan-answer-card.json", lastmod: "2026-12-18" },
  { loc: "/publications/2026-12-22/", lastmod: "2026-12-22" },
  { loc: "/publications/2026-12-22/ai-automation-decision-log.html", lastmod: "2026-12-22" },
  { loc: "/publications/2026-12-22/ai-automation-decision-log.png", lastmod: "2026-12-22" },
  { loc: "/publications/2026-12-22/ai-automation-decision-log.svg", lastmod: "2026-12-22" },
  { loc: "/publications/2026-12-22/ai-automation-decision-log-answer-card.json", lastmod: "2026-12-22" },
  { loc: "/publications/2026-12-23/", lastmod: "2026-12-23" },
  { loc: "/publications/2026-12-23/ai-vendor-pilot-scorecard.html", lastmod: "2026-12-23" },
  { loc: "/publications/2026-12-23/ai-vendor-pilot-scorecard.png", lastmod: "2026-12-23" },
  { loc: "/publications/2026-12-23/ai-vendor-pilot-scorecard.svg", lastmod: "2026-12-23" },
  { loc: "/publications/2026-12-23/ai-vendor-pilot-scorecard-answer-card.json", lastmod: "2026-12-23" },
];

function buildSitemapXml(origin: string): string {
  const urls = sitemapEntries
    .map((entry) => `  <url><loc>${origin}${entry.loc}</loc><lastmod>${entry.lastmod}</lastmod></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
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

  // Bypass any stuck static/edge sitemap.xml (observed live loc count=7 while git has 17).
  if (pathname === "/sitemap.xml") {
    const origin = "https://aicloudstrategist.com";
    const body = buildSitemapXml(origin);
    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        "X-AICS-Sitemap": "middleware-26",
      },
    });
  }

  // Cloudflare Pages does not consistently expose nested index.html files;
  // keep the dated publication hub live and crawlable at its canonical URL.
  if (pathname === "/publications/2026-12-18" || pathname === "/publications/2026-12-18/") {
    return new Response(publicationIndexHtml, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        "X-AICS-Publication-Index": "middleware-1",
      },
    });
  }

  if (pathname === "/publications/2026-12-22" || pathname === "/publications/2026-12-22/") {
    return new Response(currentPublicationIndexHtml, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        "X-AICS-Publication-Index": "middleware-2",
      },
    });
  }

  if (pathname === "/publications/2026-12-23" || pathname === "/publications/2026-12-23/") {
    return new Response(latestPublicationIndexHtml, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        "X-AICS-Publication-Index": "middleware-3",
      },
    });
  }

  const response = await context.next();
  const requestUrl = new URL(context.request.url);
  const method = context.request.method.toUpperCase();
  // API/functions responses must pass through unchanged (pathnames like /api/chat
  // look "extensionless" and would otherwise be treated as HTML documents).
  if (pathname === "/api" || pathname.startsWith("/api/")) return response;
  if (
    pathname === "/robots.txt"
    || pathname === "/llms.txt"
    || pathname === "/llms-full.txt"
    || pathname === "/40e44a58612d3ad782ec35d292fa20ce.txt"
  ) {
    return response;
  }
  const accept = context.request.headers.get("Accept") || "";
  const filename = pathname?.split("/").pop() || "";
  const isHtmlPath = !filename.includes(".") || filename.toLowerCase().endsWith(".html");
  const isDocument = (method === "GET" || method === "HEAD") && isHtmlPath;
  if (!pathname || !isDocument) return response;

  const geo = geoCurrency(context.request);

  if (indexableExact.has(pathname)) {
    const headers = withGeoHeaders(response.headers, geo);
    headers.set("Content-Type", "text/html; charset=utf-8");
    if (requestUrl.hostname.endsWith(".pages.dev")) headers.set("X-Robots-Tag", "noindex, follow, noarchive");
    else headers.delete("X-Robots-Tag");
    return injectGeoScript(
      new Response(response.body, { status: response.status, statusText: response.statusText, headers }),
      geo,
      headers,
    );
  }

  if (privateExact.has(pathname)) {
    const headers = withGeoHeaders(response.headers, geo);
    headers.set("Content-Type", "text/html; charset=utf-8");
    headers.set("Cache-Control", "no-store");
    headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return injectGeoScript(
      new Response(response.body, { status: response.status, statusText: response.statusText, headers }),
      geo,
      headers,
    );
  }

  const legacyTarget = legacyRedirects.get(pathname)
    || legacyPrefixRedirects.find(([prefix]) => pathname.startsWith(prefix))?.[1];
  if (legacyTarget) {
    return new Response(null, {
      status: 301,
      headers: {
        Location: new URL(legacyTarget, requestUrl).toString(),
        "Cache-Control": "public, max-age=300",
        "X-Robots-Tag": "noindex, follow, noarchive",
      },
    });
  }

  if (response.status >= 400) {
    const headers = new Headers(response.headers);
    headers.set("Cache-Control", "no-store");
    headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }

  return new Response("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
};
