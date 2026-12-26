// One-time edit: keep the approved pages, remove links to every hidden page.
const fs=require('fs');
const S={ 'index.html':'enterprise-ai','services/index.html':'enterprise-ai','services/ai-mlops/index.html':'production-ai-assurance','services/ai-automation/index.html':'ai-systems-agents','services/cloud-finops/index.html':'ai-finops-cloud-economics','services/cloud-security/index.html':'ai-security-sovereignty','services/devops-observability/index.html':'managed-ai-operations','services/website-digital-presence/index.html':'business-growth-systems','lead-capture-follow-up/index.html':'business-growth-systems','trust-compliance/index.html':'business-growth-systems','growth-control-os/index.html':'business-growth-systems','ai-creative-studio/index.html':'ai-creative-studio','about/index.html':'enterprise-ai','contact.html':'enterprise-ai','thank-you.html':'enterprise-ai','404.html':'enterprise-ai','privacy':'enterprise-ai','privacy.html':'enterprise-ai','terms':'enterprise-ai','terms.html':'enterprise-ai'};
const must=(h,a,b,f)=>{if(!(a instanceof RegExp?a.test(h):h.includes(a)))throw Error(f+': not found '+String(a).slice(0,90));return h.replace(a,()=>b)};
const extra={
'index.html':h=>{h=must(h,/\s*<a class="btn btn-light" href="\/pricing\/">[^<]*<\/a>/,'','home');return must(h,'<a class="btn btn-light" href="/services/production-ai-readiness/">See the diagnostic</a>','<a class="btn btn-light" href="#what-we-do">See what we do</a>','home')},
'services/index.html':h=>{h=must(h,' <a class="btn btn-light" href="/pricing/">See pricing paths</a>','','svc');h=must(h,'<a href="/services/production-ai-readiness/">Production AI Readiness</a>','<a href="/services/ai-mlops/">Production AI Assurance</a>','svc');
 h=must(h,'<a href="/services/lead-generation-seo/">Lead generation &amp; SEO</a></h3><p>Capture paths with claims you can stand behind.</p>','<a href="/lead-capture-follow-up/">AI Lead Intelligence</a></h3><p>Capture, qualify, route and follow up every enquiry.</p>','svc');
 h=must(h,'<a href="/services/whatsapp-automation/">WhatsApp &amp; workflow automation</a></h3><p>Follow-up that still has a human gate when it matters.</p>','<a href="/trust-compliance/">AI Trust Layer</a></h3><p>Privacy, consent and trust controls for customer journeys.</p>','svc');
 return must(h,'<a href="/services/crm-automation/">CRM automation</a></h3><p>Handoffs a named owner can actually run.</p>','<a href="/growth-control-os/">AI Growth Operations</a></h3><p>Connected workflows and clear reporting across growth work.</p>','svc')},
'services/ai-automation/index.html':h=>{h=must(h,/\s*<a href="\/case-studies\/">Evidence<\/a>(?=\s*<a href="\/contact)/,'','agents');return must(h,/\s*<a class="asa-text-link" href="\/case-studies\/">[\s\S]*?<\/a>\s*<a class="asa-text-link" href="\/resources\/[\s\S]*?<\/a>/,'','agents')},
'services/cloud-finops/index.html':h=>{h=must(h,/\s*<div class="finops-evidence-action">[\s\S]*?<\/div>/,'','finops');h=must(h,/\s*<div class="grid2 finops-grid" data-finops-revenue-bridge[\s\S]*?<p class="note">These public entry paths[\s\S]*?<\/p>/,'','finops');return h.replace(/\s*<a class="btn secondary[^>]*href="\/resources\/cloud-ai-economics-decision-pack\/"[\s\S]*?<\/a>/g,'')},
'about/index.html':h=>{h=must(h,'<a href="/resources/cloud-ai-economics-decision-pack/">Open the representative pack','<a href="/services/cloud-finops/">See the representative outputs','about');h=must(h,'The Cloud &amp; AI Economics Decision Pack uses a synthetic scenario to expose sources, assumptions, owners, constraints and decision states.','Our AI FinOps page shows example outputs, with their sources, assumptions, owners and decision states.','about');h=must(h,/\s*<article class="proof-record dossier-reveal"><p class="proof-label self">[\s\S]*?<\/article>/,'','about');h=must(h,'<div class="proof-classification">','<div class="proof-classification" data-two>','about');h=must(h,'<a href="/case-studies/">View the proof policy</a>','','about');return must(h,'</head>','<style>@media(min-width:761px){body.about-dossier .proof-classification[data-two]{grid-template-columns:repeat(2,minmax(0,1fr))}}</style></head>','about')},
'contact.html':h=>{h=must(h,' If you need a low-friction first step, start with a free public-journey review or a fixed-scope diagnostic path before requesting custom delivery.','','contact');h=must(h,/<a class="btn btn-primary" href="\/free-business-review\/\?source=contact-hero">[\s\S]*?<\/a>\s*<a class="btn"[^>]*href="\/pricing[\s\S]*?<\/a>/,'<a class="btn btn-primary" href="#contactForm">Write to us <span class="arrow">→</span></a>','contact');
 h=must(h,'            <button id="contactSubmitButton"','            <label for="contact_consent" style="display:flex;gap:10px;align-items:flex-start;cursor:pointer"><input id="contact_consent" name="privacy_consent" type="checkbox" value="yes" required style="width:20px;height:20px;min-height:0;flex:none;margin:2px 0 0;padding:0" /><span>I agree that AICloudStrategist may use these details to reply to my enquiry. <span class="required-mark" aria-hidden="true">*</span></span></label>\n            <button id="contactSubmitButton"','contact');
 return must(h,"      company_website: payload.company_website\n","      company_website: payload.company_website,\n      privacy_consent: payload.privacy_consent || ''\n",'contact')},
'thank-you.html':h=>{h=must(h,'<a href="/local.html" class="btn btn-primary btn-lg">Review Local packages</a>','<a href="/" class="btn btn-primary btn-lg">Back to home</a>','ty');return must(h,'<a href="/resources" class="btn btn-secondary btn-lg">Browse free resources</a>','<a href="/services/" class="btn btn-secondary btn-lg">See our services</a>','ty')}
};
const foot=h=>h.replace('<a href="/case-studies/">Evidence</a><a href="/#engagement">','<a href="/#engagement">').replace('<a href="/contact.html?service=business-growth-systems">Business Growth Systems</a><a href="/ai-creative-studio/">AI Creative Studio</a><a href="/resources/">Enterprise AI resources</a><a href="/case-studies/">Proof policy</a>','<a href="/services/website-digital-presence/">AI Digital Presence</a><a href="/lead-capture-follow-up/">AI Lead Intelligence</a><a href="/trust-compliance/">AI Trust Layer</a><a href="/growth-control-os/">AI Growth Operations</a><a href="/ai-creative-studio/">AI Creative Studio</a>').replace('<h2>Specialist Practices</h2>','<h2>Growth &amp; Creative</h2>');
const out={};
for(const [f,svc] of Object.entries(S)){let h=fs.readFileSync(f,'utf8');const crlf=h.includes('\r\n');h=h.replace(/\r\n/g,'\n');h=foot(h);if(extra[f])h=extra[f](h);h=h.replace(/href="\/free-business-review\/[^"]*"/g,`href="/contact.html?service=${svc}"`).replace(/\/js\/site-navigation\.js\?v=[^"]+/g,'/js/site-navigation.js?v=clean-20261225');out[f]=crlf?h.replace(/\n/g,'\r\n'):h}
let n=fs.readFileSync('js/site-navigation.js','utf8').replace(/\r\n/g,'\n');
for(const l of ['    { label: "Proof", href: "/case-studies/" },\n','    { label: "Resources", href: "/resources/" },\n','            { label: "Evidence", href: "/case-studies/" },\n','            { label: "Enterprise AI resources", href: "/resources/" },\n','            { label: "Proof policy", href: "/case-studies/" },\n'])n=must(n,l,'','nav');
n=must(n,'            { label: "Business Growth Systems", href: "/contact.html?service=business-growth-systems" },\n','            { label: "AI Digital Presence", href: "/services/website-digital-presence/" },\n            { label: "AI Lead Intelligence", href: "/lead-capture-follow-up/" },\n            { label: "AI Trust Layer", href: "/trust-compliance/" },\n            { label: "AI Growth Operations", href: "/growth-control-os/" },\n','nav');
n=must(n,'"Specialist Practices"','"Growth & Creative"','nav');out['js/site-navigation.js']=n;
out['js/main.js']=fs.readFileSync('js/main.js','utf8').replace('href="/free-business-review/">Book free review','href="/contact.html?service=enterprise-ai">Contact us');
let m=fs.readFileSync('functions/_middleware.ts','utf8').replace(/\r\n/g,'\n');
m=must(m,'function canonicalizePathname',`// Only these pages are public. Every other page stays in the repository and
// sends visitors to the closest public page.
const livePages = [
  "/", "/services/", "/services/ai-mlops/", "/services/ai-automation/",
  "/services/cloud-finops/", "/services/cloud-security/", "/services/devops-observability/",
  "/services/website-digital-presence/", "/lead-capture-follow-up/", "/trust-compliance/",
  "/growth-control-os/", "/ai-creative-studio/", "/about/", "/contact", "/privacy", "/terms",
];
const unlisted = ["/thank-you", "/404", "/google6a1149ba27204462"];
const assetPrefixes = ["/assets/", "/css/", "/js/", "/api/", "/cdn-cgi/", "/.well-known/"];
const hiddenSections = [
  "/resources", "/publications", "/case-studies", "/industries", "/downloads", "/demos",
  "/partners", "/packages", "/tools", "/webinars", "/diagnostics", "/trust-assets",
];

const plain = (path: string) => path.replace(/\\/index(\\.html)?$|\\.html$/i, "").replace(/\\/$/, "") || "/";
const livePlain = new Set([...livePages, ...unlisted].map(plain));

function hiddenTarget(pathname: string): string | null {
  if (assetPrefixes.some((prefix) => pathname.startsWith(prefix)) && !pathname.endsWith(".html")) return null;
  const path = plain(pathname);
  if (livePlain.has(path)) return null;
  const inHiddenSection = hiddenSections.some((section) => path === section || path.startsWith(section + "/"));
  const lastSegment = path.slice(path.lastIndexOf("/") + 1);
  if (!inHiddenSection && lastSegment.includes(".")) return null;
  if (/free-business-review|contact|book|audit$|payments|pricing|roi-|calculator/.test(path)) return "/contact";
  if (/finops|cloud-cost|cloud-ai-economics|cost-efficiency|(aws|azure|google-cloud)-bill/.test(path)) return "/services/cloud-finops/";
  if (/dpdp|privacy|trust|gdpr|hipaa|policykart/.test(path)) return "/trust-compliance/";
  if (/whatsapp|lead|crm|follow-up|appointment|missed-call/.test(path)) return "/lead-capture-follow-up/";
  if (/website|local/.test(path)) return "/services/website-digital-presence/";
  if (/production-ai|ai-automation-agency/.test(path)) return "/services/ai-mlops/";
  if (/agents|chatbot|voice|workflow|automation/.test(path)) return "/services/ai-automation/";
  if (inHiddenSection || path.startsWith("/services/")) return "/services/";
  return null;
}

function canonicalizePathname`,'mw');
m=must(m,'  return context.next();',`  const method = context.request.method;
  const target = method === "GET" || method === "HEAD" ? hiddenTarget(pathname as string) : null;
  if (target) {
    return new Response(null, { status: 302, headers: { Location: target, "Cache-Control": "no-store" } });
  }

  return context.next();`,'mw');out['functions/_middleware.ts']=m;
const live=['/','/services/','/services/ai-mlops/','/services/ai-automation/','/services/cloud-finops/','/services/cloud-security/','/services/devops-observability/','/services/website-digital-presence/','/lead-capture-follow-up/','/trust-compliance/','/growth-control-os/','/ai-creative-studio/','/about/','/contact','/privacy','/terms'];
out['sitemap.xml']='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+live.map(u=>`  <url><loc>https://aicloudstrategist.com${u}</loc></url>`).join('\n')+'\n</urlset>\n';
for(const [f,h] of Object.entries(out))fs.writeFileSync(f,h);console.log('changed',Object.keys(out).length);
