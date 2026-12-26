// Writes every inner page from one template so header, footer, type and colour stay the same.
// Run from the project root: node scripts/build_inner_pages.mjs
import fs from "node:fs";
const V = "20261226e";
// Sample websites on the Get Online page. Each one opens inside the page and loads only when clicked.
const samples = `<section class="section in-try" id="samples"><div class="container"><h2>Click one. Yours could feel like this.</h2><p class="in-lead">Five full websites we made as samples. The brands are invented, so play with everything.</p><div class="try-grid">${[
  ["store", "Merrygo", "Online store. Spin the wheel, fill a cart and go all the way through checkout."], ["cafe", "Amber & Oak", "Cafe and restaurant. Order from the menu and pick your table."], ["ring", "Noorvella", "Jewellery. Design a ring and add a name."], ["hospital", "Banyan House", "Hospital. Open the doors and book a visit."], ["gym", "Heavy Monday", "Gym. Load the bar and save a spot in class."],
].map(([id, name, text]) => `<a class="try" href="/assets/samples/${id}/" data-sample="${name.replace("&", "&amp;")}"><span class="try-pic"><img src="/assets/samples/${id}.jpg" width="1280" height="728" alt="${name.replace("&", "&amp;")} sample website" loading="lazy"></span><b>${name.replace("&", "&amp;")}</b><span>${text}</span><i>Open the sample</i></a>`).join("")}</div></div>
<dialog class="try-box" id="try-box" aria-label="Sample website"><div class="try-bar"><b id="try-name"></b><span class="try-size" role="group" aria-label="Screen size"><button type="button" data-size="wide" aria-pressed="true">Computer</button><button type="button" data-size="phone" aria-pressed="false">Phone</button></span><a class="btn btn-primary" href="/contact/?service=business-website">Plan my website</a><button type="button" class="try-shut">Close</button></div><div class="try-view"></div></dialog>
<script>
(() => {
  const box = document.getElementById("try-box"), view = box.querySelector(".try-view"), sizes = [...box.querySelectorAll("[data-size]")];
  const size = (s) => { box.classList.toggle("is-phone", s === "phone"); sizes.forEach((b) => b.setAttribute("aria-pressed", b.dataset.size === s)); };
  document.querySelectorAll("[data-sample]").forEach((a) => a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !box.showModal) return; e.preventDefault();
    const f = document.createElement("iframe"); f.title = a.dataset.sample + " sample website"; f.src = a.href; view.replaceChildren(f); document.getElementById("try-name").textContent = a.dataset.sample; size("wide"); document.documentElement.classList.add("try-open"); box.showModal(); f.addEventListener("load", () => f.focus());
  }));
  sizes.forEach((b) => b.addEventListener("click", () => size(b.dataset.size)));
  box.querySelector(".try-shut").addEventListener("click", () => box.close());
  box.addEventListener("close", () => { view.replaceChildren(); document.documentElement.classList.remove("try-open"); });
})();
</script></section>`;
const home = fs.readFileSync("index.html", "utf8").replace(/\r\n/g, "\n");
const footer = home.match(/<footer class="aics-global-footer"[\s\S]*?<\/footer>/)[0];
const scene = (id) => {
  const start = home.indexOf('<div class="sv-scene', home.indexOf(`id="${id}"`));
  return home.slice(start, home.indexOf('<div class="sv-text">', start)).trim();
};
const contact = (s) => `/contact.html${s ? `?service=${s}` : ""}`;
const book = '<a class="btn btn-light" href="https://cal.com/contact-ai-cloud-8abdmc/30-min-fit-review" target="_blank" rel="noopener">Book a 30-minute call</a>';
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
// The picture on each card is a still from the page it leads to.
const cardPics = { "/services/ai-mlops/": ["55", "28% 45%"], "/services/ai-automation/": ["16", "50% 70%"], "/services/cloud-finops/": ["50", "50% 40%"], "/services/cloud-security/": ["8", "85% 30%"], "/services/devops-observability/": ["101", "66% 50%"], "/services/website-digital-presence/": ["2", "55% 100%"], "/lead-capture-follow-up/": ["3", "50% 40%"], "/trust-compliance/": ["203", "78% 40%"], "/growth-control-os/": ["75-still", "50% 70%"], "/ai-creative-studio/": ["studio", "50% 30%"], "/#services": ["16", "50% 60%"], "/get-growing/": ["21-still", "50% 100%"], "/#business-growth-systems": ["33", "66% 50%"] };
const cardPic = (href) => { const [pic, at] = cardPics[href] || ["7", "70% 30%"]; return `--pic:url(${pic === "studio" ? "/assets/ai-creative-studio/images/studio-hero.jpg" : `/assets/hero/${pic}.jpg`}?v=2);--at:${at}`; };
const S = {
  gap: (d) => `<section class="section"><div class="container"><h2>${d.h}</h2>${d.p ? `<p class="in-lead">${d.p}</p>` : ""}<ul class="in-gap">${d.rows.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join("")}</ul></div></section>`,
  list: (d) => `<section class="section"><div class="container in-split"><div><h2>${d.h}</h2>${d.p ? `<p class="in-lead">${d.p}</p>` : ""}${d.shape ? `<canvas class="in-shape" data-shape="${d.shape}" aria-hidden="true"></canvas>` : ""}</div><ul class="in-list">${d.items.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("")}</ul></div></section>`,
  steps: (d) => `<section class="section"><div class="container"><h2>${d.h}</h2>${d.p ? `<p class="in-lead">${d.p}</p>` : ""}<ol class="hp-steps in-steps" style="--n:${d.items.length}">${d.items.map(([a, b], i) => `<li style="--i:${i}"><h3>${a}</h3><p>${b}</p></li>`).join("")}</ol></div></section>`,
  say: (d) => `<section class="section in-say"><div class="container"><h2>${d.h}</h2><p>${d.p}</p></div></section>`,
  fit: (d) => `<section class="section"><div class="container"><h2>${d.h}</h2><div class="in-fit"><div><h3>${d.a[0]}</h3><ul>${d.a[1].map((x) => `<li>${x}</li>`).join("")}</ul></div><div><h3>${d.b[0]}</h3><ul>${d.b[1].map((x) => `<li>${x}</li>`).join("")}</ul></div></div></div></section>`,
  faq: (d) => `<section class="section"><div class="container in-split"><div><h2>${d.h}</h2></div><div class="in-faq">${d.items.map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join("")}</div></div></section>`,
  doors: (d) => `<section class="section"><div class="container">${d.groups.map((g) => `<div class="hp-doors in-group"${g.id ? ` id="${g.id}"` : ""}><div class="hp-doors-head"><h2>${g.h}</h2><p>${g.p}</p></div><ul>${g.items.map(([a, b, href]) => `<li><a href="${href}" style="${cardPic(href)}"><span><b>${a}</b>${b}</span>${arrow}</a></li>`).join("")}</ul></div>`).join("")}</div></section>`,
  data: (d) => `<section class="section" id="data-safety"><div class="container in-split"><div><h2>${d.h}</h2><p class="in-lead">${d.p}</p></div><ul class="in-list">${d.items.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("")}</ul></div></section>`,
  raw: (d) => d.html,
};
const L = {
  test: ["Production AI Assurance", "Find out if your AI is ready to launch.", "/services/ai-mlops/"],
  agents: ["AI Systems &amp; Agents", "AI that does the work and asks a person when it matters.", "/services/ai-automation/"],
  cost: ["AI FinOps &amp; Cloud Costs", "Know what each cost is for and who owns it.", "/services/cloud-finops/"],
  safe: ["AI Security &amp; Compliance", "Limits on what your AI can open, share and do.", "/services/cloud-security/"],
  run: ["Managed AI Operations", "Catch problems before your customers do.", "/services/devops-observability/"],
  web: ["Get Online <small>Websites</small>", "A website that makes people want to call you.", "/services/website-digital-presence/"],
  lead: ["Get Leads <small>Lead capture and follow-up</small>", "Every enquiry saved, answered and followed up.", "/lead-capture-follow-up/"],
  trust: ["Get Trusted <small>Privacy and customer trust</small>", "Clear privacy, consent and safe customer data.", "/trust-compliance/"],
  grow: ["Get Found <small>Digital marketing</small>", "SEO, ads and social media that bring people to you.", "/growth-control-os/"],
  all: ["Get Growing <small>Growth OS</small>", "All four, working as one system.", "/get-growing/"],
};
const next = (p, ...k) => ["doors", { groups: [{ h: "What goes well with this", p, items: k.map((x) => L[x]) }] }];
const pages = {
  "services/ai-mlops/index.html": { name: "Production AI Assurance", svc: "production-ai-assurance", scene: "sv-panel-1", work: "A customer asks about a return. The AI gets the policy wrong. We catch it before launch.",
    title: "AI Testing Before Launch | AICloudStrategist", desc: "We test your AI with hard questions before launch and tell you clearly: launch, fix or wait. Book a free 30-minute call.",
    h1: "Is your AI ready for real customers?", lead: "We test it with the hard questions first. Then you get a clear answer: launch, run a small pilot, fix or wait.", cta: "Test my AI",
    end: ["Find the wrong answer before your customer does.", "Tell us what your AI does and what worries you about it."],
    body: [
      ["gap", { h: "A good demo does not prove it is ready", rows: [["It passed your tests", "Nobody tried the difficult cases."], ["The answers look good", "Nobody wrote down what a bad answer is."], ["A person checks it", "That person has no rule for when to step in."], ["You will watch it later", "It can fail for weeks and nobody sees it."]] }],
      ["steps", { h: "How we test it", items: [["Understand", "Who uses it, what it decides and what it must never do."], ["Try to break it", "Normal questions, odd questions and the ones people ask when they are angry."], ["Write it down", "What failed, how serious it is and who should fix it."], ["Decide", "Launch, pilot, fix or wait, with the reasons."]] }],
      ["say", { h: "If it is not ready, we will tell you.", p: "Our advice follows what we saw in testing. We do not sell a platform, so we have no reason to push one." }],
      ["list", { h: "What you get", p: "The exact set depends on your system. We agree it before we start.", items: [["Readiness report", "What is ready, what is not and what must change first."], ["Risk list", "Each risk, how bad it is and who owns it."], ["Test results", "What we asked, what your AI said and where it failed."], ["Human check points", "Where a person must review, approve or stop the AI."], ["One-page summary", "For the person who has to sign off the launch."]] }],
      ["fit", { h: "When to call us", a: ["Good time to start", ["You are about to put a chatbot, agent or AI feature in front of customers.", "Your AI is live, but nobody can say how often it is wrong.", "You are changing the model, the data or the prompts.", "A mistake in your field is serious, as in health or finance."]], b: ["Start somewhere else", ["You do not have an AI system yet. Begin with AI Systems &amp; Agents.", "You need a legal certificate. We test and advise, but we do not certify."]] }],
      next("You can stop after the test. These help when it finds something to fix.", "agents", "safe", "run")] },
  "services/ai-automation/index.html": { name: "AI Systems & Agents", svc: "ai-systems-agents", scene: "sv-panel-2", work: "The agent does the steps itself. When the refund is above the limit, it waits for a person.",
    title: "AI Agents and Business Automation | AICloudStrategist", desc: "We build AI agents that finish everyday work, use the tools you have and ask a person when it matters. Book a free 30-minute call.",
    h1: "Let AI handle your repeat work.", lead: "We build AI agents that finish a task from start to end, use the tools you already have and stop to ask a person when it matters.", cta: "Show us the task",
    end: ["Which task eats your team’s day?", "Describe one. We will tell you if AI should do it, help with it or stay away."],
    body: [
      ["gap", { h: "Where your team loses time", rows: [["Requests come from everywhere", "Email, forms, chats and calls never meet in one place."], ["People decide from memory", "Two customers get two different answers."], ["Problems show up late", "The customer notices before you do."], ["Everyone is busy", "Nobody knows who has the next step."]] }],
      ["steps", { h: "What happens when a request comes in", items: [["Check", "The AI looks up who is asking and what the rules say."], ["Prepare", "It drafts the reply, the update or the next step."], ["Ask", "If it is unsure or the matter is sensitive, a person decides."], ["Finish", "It does the approved work and keeps a record."]] }],
      ["say", { h: "Not every job should go to AI.", p: "If a task is too sensitive or too unclear, we will say so. Some work is better with a person in charge and AI helping." }],
      ["list", { h: "How we build it", items: [["We find the right task", "One that costs you time, happens often and has clear rules."], ["We draw the limits", "What the AI may see, what it may do and when it must ask."], ["We build a small version", "It handles normal, odd and failed cases before it grows."], ["We hand it over properly", "You get instructions, a view of what it did and a named owner."]] }],
      ["faq", { h: "Before you ask", items: [["What should we automate first?", "Start with one task where delay, repeated manual work or mixed-up decisions cost you money. We check the value and the risk before we recommend anything."], ["Will it work with our current systems?", "Usually, yes. We build around the systems that already hold your data. We suggest replacing one only when it makes the work unsafe or impossible."], ["How do you control sensitive work?", "With permissions, approval steps, a safe fallback and a full record. Sensitive or uncertain decisions stay with people."], ["What decides the time and cost?", "How many systems are involved, the quality of your data and how much control the task needs. We confirm both after the first look."]] }],
      next("Add these only when the task needs them.", "test", "safe", "run")] },
  "services/cloud-finops/index.html": { name: "AI FinOps & Cloud Costs", svc: "ai-finops-cloud-economics", scene: "sv-panel-3", work: "One week costs far more than the rest. We find the reason and the owner.",
    title: "Cloud and AI Cost Reduction (FinOps) | AICloudStrategist", desc: "Cloud bill growing? We find out why, who owns each cost and what to change first, across cloud and AI. Book a free 30-minute call.",
    h1: "Find out why the bill went up.", lead: "We trace your cloud and AI spend to its source, put a name against each cost and show you what to change first.", cta: "Look into my costs",
    end: ["Do not wait for the next bill.", "Tell us what changed. No billing files or passwords are needed for the first conversation."],
    body: [
      ["gap", { h: "You can see the bill, but can you explain it?", rows: [["The bill grew again", "Shared costs belong to nobody."], ["There is a forecast", "Finance and engineering do not trust the same one."], ["AI use is rising", "Nobody knows what one useful answer costs."], ["A tool found savings", "Nobody has the time or the right to act on them."]] }],
      ["steps", { h: "From a big bill to a clear decision", items: [["See", "We sort the spend and show which parts nobody can explain."], ["Own", "Each cost gets a team, a product and a person."], ["Choose", "We weigh the saving against speed, safety and quality."], ["Prove", "We check later that the saving is real and still there."]] }],
      ["say", { h: "The cheapest option is not always the right one.", p: "Sometimes the answer is to spend more on what works and stop what does not. We do not promise a saving before we have seen the work behind it." }],
      ["list", { h: "What we look at", items: [["Cloud", "AWS, Azure and Google Cloud: servers, storage, data transfer and Kubernetes."], ["AI", "GPUs, tokens, models, training, and the people who review the output."], ["Commitments", "Reserved capacity and contracts, before you sign for more."], ["Cost per result", "What you pay for each order, customer or useful answer."], ["Action list", "What to do in the next 90 days, with an owner for each step."]] }],
      ["raw", { html: '<section class="section in-sample" id="sample-report"><div class="container"><h2>See the kind of report you get.</h2><p>This sample uses a made-up company and made-up numbers. The layout is the one we use: who owns each cost, what is safe to cut and what to leave alone.</p><p><a class="btn btn-primary" href="/assets/downloads/sample-cloud-ai-cost-report.pdf" target="_blank" rel="noopener">Open the sample report (PDF)</a></p></div></section>' }],
      ["faq", { h: "Before you ask", items: [["How long does it take?", "Usually 10 to 15 business days for one cloud setup, once we have the billing data. Larger setups take longer, and we tell you before we start."], ["Do you need our passwords?", "No. We work from billing exports that your team creates. You can hide account names and customer details first."], ["Will you change anything in our cloud?", "Not during the review. You get the findings and the action list, and your team decides what to change."], ["Do you take a share of the savings?", "No. You agree a fixed scope and fee in writing before we start. We do not promise a saving in advance."]] }],
      ["fit", { h: "Is this for you?", a: ["Yes, if", ["Cloud or AI spend now affects your budget or margin.", "Several teams share the bill and argue about it.", "A renewal, migration or large AI project is coming up.", "Your leaders want proof that a saving really happened."]], b: ["No, if", ["You only want a reseller discount. We do not resell cloud.", "You need a guaranteed saving before anyone looks at the work.", "You need accounting, tax or legal advice."]] }],
      next("Costs often point to something else that needs fixing.", "agents", "run", "test")] },
  "services/cloud-security/index.html": { name: "AI Security & Compliance", svc: "ai-security-sovereignty", scene: "sv-panel-4", work: "A stranger asks for another customer’s address. The AI says no.",
    title: "AI Security Testing and Access Control | AICloudStrategist", desc: "We decide with you what your AI may open, share and do, then test those limits before someone else does. Book a free 30-minute call.",
    h1: "What could your AI give away?", lead: "We set hard limits on what your AI can open, share and do. Then we try to break them before anyone else does.", cta: "Check my AI’s limits",
    end: ["Close the door before someone tries it.", "Tell us what your AI can reach. Please do not send passwords or private data."],
    body: [
      ["gap", { h: "AI opens doors that were closed before.", rows: [["It only reads data", "One new tool, and it can change data too."], ["Your data stays inside", "Prompts, logs and reviewers can carry it out."], ["The provider is well known", "Do you know where it keeps your data, and for how long?"], ["There is a policy", "Nobody can show that it is followed."]] }],
      ["steps", { h: "How we protect it", items: [["Map", "Every person, tool, provider and place your data touches."], ["Attack", "We look for the ways it could leak or act without permission."], ["Limit", "We set access, approvals and safe stops, each with an owner."], ["Check", "We test the limits and write down what is still open."]] }],
      ["say", { h: "It should open only what it needs.", p: "Reading and changing are separate permissions. Anything serious waits for a person." }],
      ["list", { h: "What you get", items: [["A map of your data", "What moves, where it is kept and who can see it."], ["A permission list", "Who or what can read, change, approve and send."], ["A risk list", "Each risk, its effect on the business and who owns it."], ["Proof for customers and auditors", "Which control covers which rule, and what is missing."], ["A repair plan", "What to fix first and what can wait."]] }],
      ["fit", { h: "What we do, and what we do not", a: ["We help when", ["Your AI is close to launch and touches private data.", "A customer or your board asks how the AI is controlled.", "You must decide where your data and models may run."]], b: ["You need a specialist for", ["A stand-alone penetration test.", "A legal opinion or an official certificate.", "A 24-hour security team or emergency response."]] }],
      next("Security is one part of a safe launch.", "test", "agents", "run")] },
  "services/devops-observability/index.html": { name: "Managed AI Operations", svc: "managed-ai-operations", scene: "sv-panel-5", work: "It slows down at 2:14 at night. The alert goes out a minute later.",
    title: "AI Monitoring and Support | AICloudStrategist", desc: "We set up the checks, alerts and plans that catch AI problems before your customers do. Book a free 30-minute call.",
    h1: "It broke at 2 am. Who noticed?", lead: "We set up the checks, alerts and plans that catch a problem before your customer calls about it.", cta: "Check my AI service",
    end: ["Know before your customer does.", "Tell us which AI service matters most. We will tell you if we can help."],
    body: [
      ["gap", { h: "Everything looks fine, but the service is broken", rows: [["The server is up", "Answers take so long that people leave."], ["The app replies", "It is using old information."], ["The dashboard is healthy", "One tool fails and nobody can finish an order."], ["Every team did its part", "Nobody is in charge of the whole service."]] }],
      ["steps", { h: "What happens when something goes wrong", items: [["Notice", "An alert fires on what customers feel, not only on servers."], ["Decide", "A named person judges how serious it is."], ["Recover", "They follow a written plan, or switch to a safe backup."], ["Learn", "We record the cause and close the gap."]] }],
      ["say", { h: "Start with one service and ten working days.", p: "We study one live or nearly live AI service, test one failure and tell you if it can carry the load you plan for it. We change nothing in your live system." }],
      ["list", { h: "What you get after ten days", items: [["A clear verdict", "Keep going, keep going with conditions, or fix the base first."], ["A map of the service", "What it depends on and where it can break."], ["Missing alerts", "The failures you would not see today."], ["Who does what", "Who watches, decides, repairs and tells the customer."], ["Up to ten fixes", "In order, each with an owner and a way to check it."]] }],
      ["fit", { h: "Clear lines from the start", a: ["What we can take on", ["Alerts and written plans for the agreed service.", "Leading the response when something fails.", "Going back to a safe version, where you allow it.", "Records of what happened and what changed."]], b: ["What stays with you", ["Your business process and your final decisions.", "Permission to change the live system.", "Support hours, which we agree in writing. They are not 24/7 by default."]] }],
      next("Problems in a live service often start earlier.", "test", "cost", "safe")] },
  "services/website-digital-presence/index.html": { name: "Get Online", kind: "Websites", svc: "business-website", scene: "gv-panel-1", work: "The same business, before and after. Now people can see what it sells.",
    title: "Business Website Design and Redesign | AICloudStrategist", desc: "We build your first business website, or turn your old one into a professional one. Fast, clear and yours to keep. The first review is free.",
    h1: "Your work is good. Your website hides it.", lead: "We build your first website, or turn your old one into a professional one that is fast and easy to use.", cta: "Plan my website",
    end: ["Show people how good your work is.", "Send us your old website, or tell us you are starting from zero."],
    body: [
      ["gap", { h: "People judge your business by your website.", rows: [["Your work is new", "Your website still looks ten years old."], ["You do many things", "The first page does not say what they are."], ["Most people use a phone", "Your pages were made for a computer."], ["You have no website", "People see your competitor’s website instead."]] }],
      ["list", { h: "What we build", items: [["A new website", "For a business that is starting online. We plan the pages, write the words and build it."], ["A new look for your old one", "We keep what works and redo the design, the words and the speed."], ["Pages for each service", "What you do, who it is for and what it looks like."], ["Made for phones first", "Easy to read and quick to open on a small screen."], ["Ready for Google", "Pages set up so Google can read them."]] }],
      ["raw", { html: samples }],
      ["say", { h: "Your website stays yours.", p: "The domain and the hosting are bought in your name. We set them up for you, so you never have to ask us for your own website." }],
      ["steps", { h: "How we build it", items: [["Free review", "We look at your old website, or at what you need if you have none."], ["Plan", "We agree the pages and the words."], ["Build", "You check and approve each stage."], ["Launch", "We connect your domain and put it live."]] }],
      ["faq", { h: "Before you ask", items: [["I have no website. Where do I start?", "Tell us what you sell and who buys it. We suggest the pages, and you decide."], ["Can you improve the website I already have?", "Yes, in most cases. We check it first and tell you if it is better to repair it or build it again."], ["Who buys the domain and the hosting?", "You do, in your own name. A domain is your address, like yourname.com. Hosting is where the website is kept. We help you choose and we set both up."], ["Who writes the words?", "We write them with you. You check every page before it goes live."], ["What happens after it goes live?", "The website is yours. If you want us to keep improving it, we agree that separately in writing."]] }],
      next("A good website is the first step. These help it bring customers.", "grow", "lead", "trust")] },
  "lead-capture-follow-up/index.html": { name: "Get Leads", kind: "Lead capture and follow-up", svc: "lead-follow-up", scene: "gv-panel-2", work: "A message comes in at night. It gets a reply, an owner and a reminder.",
    title: "WhatsApp and Lead Follow-up Automation | AICloudStrategist", desc: "Forms, calls and WhatsApp in one place. Every enquiry gets a reply, an owner and a reminder. Book a free 30-minute call.",
    h1: "Stop losing customers who already wrote to you.", lead: "Forms, missed calls and WhatsApp come into one place. Each enquiry gets a reply, an owner and a reminder.", cta: "Find my lost enquiries",
    end: ["Someone may be waiting for your reply now.", "Tell us where your enquiries come from. We will show you where they get lost."],
    body: [
      ["gap", { h: "Where enquiries disappear", rows: [["A message at 9:47 pm", "You see it the next afternoon."], ["A missed call", "Nobody calls back."], ["A form on your website", "It lands in an inbox nobody opens."], ["“I will follow up”", "By Friday, everyone has forgotten."]] }],
      ["steps", { h: "What happens instead", items: [["Catch", "Every form, call and message goes into one list."], ["Reply", "The customer hears back on WhatsApp."], ["Assign", "One person in your team owns it."], ["Remind", "They get a nudge before the customer goes cold."]] }],
      ["say", { h: "See every customer in one list.", p: "You see who wrote, who replied and who is still waiting. A simple sheet or dashboard is often enough." }],
      ["list", { h: "What we set up", items: [["Simple forms", "For your website, your ads and your profiles."], ["WhatsApp replies", "Friendly first answers and follow-ups."], ["A call-back list", "Missed calls become tasks."], ["Old enquiries", "We help you contact them again."]] }],
      ["faq", { h: "Before you ask", items: [["Do I need new software?", "Not always. We try to work with simple tools first."], ["Can I keep my WhatsApp number?", "Usually, yes. We check your setup before we recommend anything."], ["Can you connect it to my website?", "Yes, if your website allows changes to its forms or tracking."], ["What if I have no website?", "We can start with one simple enquiry page."], ["How fast can it go live?", "We look at how enquiries reach you today, then give you a date."]] }],
      next("More enquiries, and more trust in you.", "web", "trust", "grow")] },
  "trust-compliance/index.html": { name: "Get Trusted", kind: "Privacy and customer trust", svc: "privacy-trust", scene: "gv-panel-3", work: "The form says why you ask for a phone number and how you will use it.",
    title: "Privacy Policy, Consent and GDPR Help | AICloudStrategist", desc: "Privacy policy, consent forms and simple rules for customer data, in plain language. Get ready for laws such as GDPR and DPDP.",
    h1: "“Is my data safe with you?”", lead: "Customers want to know before they fill in your form. We help you answer with clear pages, proper consent and simple rules for your team.", cta: "Check my privacy",
    end: ["Have the answer ready.", "Send us your website. We will look at your forms and your privacy page."],
    body: [
      ["gap", { h: "Small gaps make people leave.", rows: [["Your form asks for a phone number", "It does not say what you will do with it."], ["You have a privacy policy", "It was copied from another company."], ["Customer data is “in the system”", "Nobody can say which one."], ["A customer asks you to delete it", "Your team does not know how."]] }],
      ["list", { h: "What we put in place", items: [["Privacy policy", "Written for your business, in plain language."], ["Forms with consent", "People know what they agree to, and you keep a record."], ["Trust pages", "Privacy, terms and clear contact details."], ["First steps for privacy laws", "The practical basics for where your customers are, such as GDPR in Europe and DPDP in India."], ["Rules for your team", "Short guides on what to do with customer data."], ["A data checklist", "What you hold, where it goes and which tools touch it."]] }],
      ["say", { h: "Trust is part of the sale.", p: "We give you practical help, not legal advice. When a question needs a lawyer, we will tell you." }],
      ["steps", { h: "How we fix it", items: [["Check", "We go through your site, forms and tools."], ["Plan", "You get a short list of what to fix first."], ["Fix", "We write the pages and set up the forms."], ["Keep", "Your team knows what to do when someone asks."]] }],
      next("Trust works best when the rest is in order.", "web", "lead", "safe")] },
  "growth-control-os/index.html": { name: "Get Found", kind: "Digital marketing", svc: "seo-digital-marketing", scene: "gv-panel-4", work: "Someone nearby searches for a shop like yours. They find you, with photos and a call button.",
    title: "Digital Marketing and SEO Services | AICloudStrategist", desc: "SEO, local search, Google and social media ads, and a monthly report that shows what brought enquiries. Book a free 30-minute call.",
    h1: "They searched. They found someone else.", lead: "We do your SEO and digital marketing, so more people find you on Google and social media. Then we show you what brought enquiries.", cta: "Review my marketing",
    end: ["Your next customer may be searching now.", "Send us your website or social media page. We will tell you what to fix first."],
    body: [
      ["gap", { h: "You spend on marketing. Where are the customers?", rows: [["People search for what you sell", "Your competitor comes up first."], ["The ad got many clicks", "Almost nobody called."], ["You post when you find time", "Then nothing for three weeks."], ["You get a long report", "It does not say what brought enquiries."]] }],
      ["list", { h: "What we do for you", items: [["SEO", "We fix your pages and write what people search for, so Google can show you more often."], ["Local search", "Your Google Business Profile, Maps and reviews, for customers nearby."], ["AI search", "Clear pages that ChatGPT and other AI tools can read and mention."], ["Google and social media ads", "The right people, a budget you set, and weak ads stopped early."], ["Social media", "A regular plan and posts that sound like your business."], ["A report you can read", "What you spent and which work brought enquiries."]] }],
      ["say", { h: "SEO takes time. We say so at the start.", p: "Ads can bring visitors soon after they go live. SEO usually takes months. Nobody can honestly promise you first place on Google, and we will not." }],
      ["steps", { h: "How it works", items: [["Review", "We check your website, Google results and current ads."], ["Plan", "We agree what to do first, and the budget."], ["Run", "We do the work. You approve ads and posts before they go out."], ["Improve", "Each month we do more of what works and stop what does not."]] }],
      ["faq", { h: "Before you ask", items: [["Do you guarantee first place on Google?", "No. Google decides that. We do the work that helps, and show you how your position changes."], ["Who pays for the ads?", "You pay Google or the social media company directly. Our fee is separate, and you see it in writing first."], ["Who owns the ad accounts?", "You do. We work in your accounts, so you keep everything if we stop."], ["Do I need a website first?", "It helps. If you do not have one, we can start with your Google Business Profile or one simple page."], ["Can you make the ads too?", "Yes. Our AI Creative Studio makes the pictures, reels and videos."]] }],
      next("Marketing brings people in. These help you keep them.", "web", "lead", "trust")] },
  "get-growing/index.html": { name: "Get Growing", kind: "Growth OS", svc: "growth-os", scene: "gv-panel-5", work: "One person searches, visits, leaves a number and gets a reply. Nobody drops them on the way.",
    title: "Growth OS: Website, Marketing and Leads | AICloudStrategist", desc: "Your website, marketing, follow-up and customer trust set up as one system, so customers do not get lost in between. Book a free 30-minute call.",
    h1: "Everyone did their job. The customer still left.", lead: "We set up your website, marketing, follow-up and customer trust as one system, so nobody gets lost in between.", cta: "Find where I lose customers",
    end: ["Where does your customer get lost?", "Tell us what you already have. We will tell you which part to fix first."],
    body: [
      ["gap", { h: "Each part works. The customer falls in between.", rows: [["The ad brings people in", "The page has no way to call you."], ["The website looks good", "Nobody finds it on Google."], ["Someone fills in the form", "Nobody knows whose job it is to reply."], ["The sale is lost", "Each supplier blames the other one."]] }],
      ["list", { h: "What changes when it is one system", items: [["One plan", "Your ads, pages and replies all say the same thing."], ["One customer list", "Every enquiry lands in one place, with a person who owns it."], ["One report", "You see where people came from and where they stopped."], ["One team to call", "When something breaks, you do not have to find out whose fault it is."]] }],
      ["say", { h: "You do not have to buy all four.", p: "If your website already works, keep it. We start with the part that loses you the most customers and connect the rest to it." }],
      ["steps", { h: "How we build it", items: [["Follow", "We go through your business the way a customer does, from search to reply."], ["Choose", "You see where people get lost, and we agree what to fix first."], ["Connect", "We fix that part and join it to what you already have."], ["Grow", "We add the next part only when you are ready."]] }],
      ["faq", { h: "Before you ask", items: [["Is Growth OS a software I have to buy?", "No. It is our name for these four services working together. We try to use the tools you already have."], ["Do I have to start with everything?", "No. Most businesses should start with one part. You can add the others later, or not at all."], ["I already have a website and an agency. Can you still help?", "Yes. We can work with what you have and set up only the parts that are missing."], ["What will it cost?", "It depends on which parts you need. You get the scope and the fee in writing before anything starts."], ["How long does it take?", "It depends on where we start. You get a date for each part before we begin it."]] }],
      ["doors", { groups: [{ h: "The four parts", p: "Start with any one of them.", items: [L.grow, L.web, L.trust, L.lead] }] }]] },
  "services/index.html": { name: "All services", svc: "", scene: "sv-panel-2", title: "Services | AICloudStrategist", desc: "Enterprise AI, business growth systems and creative campaigns. Start with one service.",
    h1: "Tell us the problem and start with one fix.", lead: "Safe AI for your business, more customers for your business, or ads people stop to watch. Pick one. Add another only when you need it.", cta: "Help me choose",
    end: ["Not sure which one you need?", "Describe the problem in your own words. We will point you to the right service."],
    body: [["doors", { groups: [
      { id: "enterprise-ai", h: "Enterprise AI", p: "Build AI, launch it safely and keep it under control.", items: [L.test, L.agents, L.cost, L.safe, L.run] },
      { id: "growth", h: "Business Growth Systems", p: "Websites, SEO, digital marketing and quick replies to every enquiry.", items: [L.web, L.grow, L.lead, L.trust, L.all] },
      { h: "AI Creative Studio", p: "Ads, reels and product visuals for your brand.", items: [["AI Creative Studio", "See sample films and before and after pictures.", "/ai-creative-studio/"]] }] }],
      ["steps", { h: "How we start", items: [["Talk", "Tell us the problem. The first conversation is free."], ["Agree", "You get the scope and the fee in writing."], ["Build", "We work in small stages you can check."]] }]] },
  "about/index.html": { name: "About", svc: "", scene: null, title: "About Us: AI and Cloud Consulting | AICloudStrategist", desc: "AICloudStrategist is an AI and cloud consulting company working with businesses worldwide. See how we work, who does what and how we keep your data safe.",
    h1: "We do the hard part of AI.", lead: "Building a demo is easy. Making AI safe, useful and affordable every day is harder. That is our work.", cta: "Talk to us",
    end: ["Bring us the problem.", "You do not need to know which service you want."],
    body: [
      ["list", { h: "Four rules we work by", items: [["The result comes first", "We agree what should get better before we choose any technology."], ["Clear limits", "AI gets clear limits before it is allowed to act."], ["Advice you can check", "We base advice on tests and tell you what we do not know."], ["Support after launch", "We plan alerts, repairs and support while we build."]] }],
      ["say", { h: "We would rather say “not yet” than let you launch a mistake.", p: "If your AI is not ready, or if you do not need AI at all, we will tell you." }],
      ["data", { h: "Your data stays yours.", p: "We agree what we need, how you share it and how long we keep it before anything confidential moves.", items: [["Nothing private on this website", "Please do not send passwords, keys or customer data through our forms. The first conversation does not need them."], ["An NDA first", "We sign one before you share anything confidential. Ours or yours."], ["Only what the work needs", "You decide what we may see. Names and customer details can be hidden first."], ["Deleted when you ask", "We keep working copies only for the project and a short period after it, as written in the proposal."]] }],
      ["fit", { h: "Who is responsible for what", a: ["Our part", ["Studying the problem and explaining the options.", "Design and building, within the agreed scope.", "Testing, and advice on the right controls.", "Instructions, handover and the support we agreed."]], b: ["Your part", ["Your goals and priorities.", "Your data, and who may access it.", "Legal and policy decisions.", "Final approval."]] }],
      ["doors", { groups: [{ h: "What we do", p: "Three areas, one company.", items: [["Enterprise AI", "Build, test, protect and run AI.", "/#services"], ["Business Growth Systems", "Websites, digital marketing and follow-up.", "/#business-growth-systems"], ["AI Creative Studio", "Ads, reels and product visuals.", "/ai-creative-studio/"]] }] }],
      ["raw", { html: '<section class="section in-company" id="company"><div class="container"><h2>Company details</h2><dl><div><dt>Registered name</dt><dd>AICLOUDSTRATEGIST PRIVATE LIMITED</dd></div><div><dt>Company number (CIN)</dt><dd>U62020DC2026PTC470945</dd></div><div><dt>Email</dt><dd><a href="mailto:contact@aicloudstrategist.com">contact@aicloudstrategist.com</a></dd></div><div><dt>Phone</dt><dd><a href="tel:+918796302608">+91 87963 02608</a></dd></div></dl></div></section>' }]] },
};
const media = "/assets/ai-creative-studio";
const clips = [["Fashion", "fashion-campaigns", "Your new collection, worn and moving."], ["Jewellery", "jewelry-luxury-product-ads", "Every stone catches the light."], ["Skincare and beauty", "skincare-beauty-ads", "The glow and the bottle in one shot."], ["Product films", "product-commercials", "One product, one look they remember."], ["Food and cafes", "food-cafe-commercials", "Make them hungry before they see the menu."], ["Founder films", "founder-personal-brand-films", "Put a face to your brand."], ["Reels and launches", "social-media-reels-launch-campaigns", "Short films made for the phone."]];
pages["ai-creative-studio/index.html"] = { name: "AI Creative Studio", svc: "ai-creative-studio", film: true, title: "AI Video Ads, Reels and Product Visuals | AICloudStrategist", desc: "Ads, reels and product visuals made from the photos you already have. See our work and tell us what you want to sell.",
  h1: "Make them stop scrolling.", lead: "Send us a product photo. We turn it into ads, reels and launch visuals for your brand.", cta: "Start my campaign",
  end: ["What are you launching next?", "Tell us what you sell and where you want to show it."],
  body: [
    ["raw", { html: `<section class="section kb" id="films"><div class="kb-head"><h2>Pick your kind of business</h2><p class="in-lead">These are our own sample films. Picture your brand in one of them.</p><div class="kb-names">${clips.map(([n, , line], i) => `<button type="button" aria-pressed="${!i}" data-line="${line}">${n}</button>`).join("")}</div></div><div class="kb-stage">${clips.map(([n, v], i) => `<button class="kb-card" type="button" aria-label="Show ${n}" data-d="${i > 3 ? i - 7 : i}"><video src="${media}/video/portfolio/${v}.mp4?v=${V}" poster="${media}/images/video-posters/${v}-face.jpg?v=${V}" muted playsinline preload="none" tabindex="-1"></video></button>`).join("")}</div><div class="kb-foot"><p aria-live="polite">${clips[0][2]}</p><div><a class="btn btn-primary" href="${contact("ai-creative-studio")}">Make one for my brand</a></div></div></section>` }],
    ["raw", { html: `<section class="section"><div class="container"><h2>From a plain photo to a campaign</h2><p class="in-lead">Drag across each picture to compare.</p><div class="in-compares">${[["skincare", "Skincare"], ["jewellery", "Jewellery"], ["cafe", "Cafe"]].map(([k, n]) => `<figure><div class="in-compare"><img src="${media}/images/before-after/${k}-after.webp" alt="${n} campaign picture" loading="lazy"><img src="${media}/images/before-after/${k}-before.webp" alt="${n} product photo before" loading="lazy"><i></i><input type="range" min="0" max="100" value="50" aria-label="Compare the ${n.toLowerCase()} photo before and after"></div><figcaption>${n}</figcaption></figure>`).join("")}</div></div></section>` }],
    ["say", { h: "Your product stays your product.", p: "We keep the shape, the logo and the packaging as they are. We change the world around them." }],
    ["steps", { h: "How a campaign is made", items: [["Send", "Photos, logo, offer and where you want to post it."], ["Choose", "We show you a direction for the look and the story."], ["Launch", "You get finished visuals, reels and the words to go with them."]] }],
    ["faq", { h: "Before you ask", items: [["Do I need to send my product to you?", "Not always. Clear photos, videos and packaging pictures are often enough. If a real shoot is needed, we will tell you."], ["Will my logo and packaging stay the same?", "Yes. We mask and edit with care so your product, logo and packaging stay accurate."], ["Can I use the visuals in paid ads?", "We make them for Meta ads, YouTube, websites and social media. Each ad platform makes its own final decision."], ["How long does it take?", "Small campaigns usually take 5 to 10 days. Larger ones depend on the number of visuals, the length of the videos and the changes you ask for."], ["Can you add music and a voice?", "Yes. We can add music, sound, captions and an AI voice."]] }],
    ["doors", { groups: [{ h: "Then turn views into customers", p: "A good ad needs somewhere to send people.", items: [L.web, L.lead, L.grow] }] }]] };

const robot = `<link rel="stylesheet" href="/css/robot.css?v=${V}">
<script defer src="/js/robot.js?v=${V}"></script>`;
const esc = (s) => s.replace(/&(?!amp;)/g, "&amp;");
const facts = (p, url) => {
  const plain = (s) => s.replace(/&amp;/g, "&");
  const site = "https://aicloudstrategist.com/";
  const name = plain(p.kind || p.name || p.title.split(" | ")[0]);
  const graph = [
    { "@type": "WebPage", "@id": `${url}#webpage`, url, name: plain(p.title), description: plain(p.desc), inLanguage: "en" },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: site }, { "@type": "ListItem", position: 2, name, item: url }] },
  ];
  if (p.svc) graph.push({ "@type": "Service", name, description: plain(p.desc), url, provider: { "@type": "Organization", name: "AICloudStrategist", url: site } });
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`;
};
const head = (p, url, old) => {
  const ld = facts(p, url);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#06131f">
<link rel="icon" href="/favicon.svg?v=ae1" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/brand/aics-touch-icon.png?v=ae1">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://aicloudstrategist.com/assets/brand/aics-enterprise-ai-og.png?v=ae1">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fonts/figtree/latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/styles.css?v=clean-navbar-20260604">
<link rel="stylesheet" href="/css/site-navigation.css?v=${V}">
<link rel="stylesheet" href="/css/homepage-enterprise.css?v=${V}">
<link rel="stylesheet" href="/css/site-look.css?v=${V}">
${ld}
<script defer src="/js/aics-analytics-shim.js?v=${V}"></script>
<script defer src="/js/aics-conversion-tracking.js?v=20261226"></script>
<script defer src="/js/site-navigation.js?v=${V}"></script>
<script defer src="/js/inner-pages.js?v=${V}"></script>
<script defer src="/js/shapes.js?v=${V}"></script>
${robot}
</head>
<body class="reform-site home-dark-theme enterprise-homepage inner-page">
<div data-aics-navigation-mount></div>
`;
};
const tail = `\n<script src="/js/main.js?v=${V}" defer></script>\n${footer}</body>\n</html>\n`;
const canonical = (old) => old.match(/<link rel="canonical" href="([^"]+)"/)[1];
// Full-screen film hero. Films live in assets/hero; each one fits what the page is about.
const films = { "index.html": 204, "services/index.html": 33, "services/ai-mlops/index.html": 55, "services/ai-automation/index.html": 16, "services/cloud-finops/index.html": 50, "services/cloud-security/index.html": 8, "services/devops-observability/index.html": 101, "services/website-digital-presence/index.html": 2, "lead-capture-follow-up/index.html": 3, "trust-compliance/index.html": 203, "growth-control-os/index.html": 75, "get-growing/index.html": 21, "about/index.html": 7, "contact.html": 33 };
const words = (s) => s.split(" ").map((w, i) => `<i><b style="--i:${i}">${w}</b></i>`).join(" ");
// Where the text sits in each hero, so it leaves the subject of the film free.
const layouts = { 204: "split", 16: "top", 2: "top", 8: "left", 203: "left", 75: "left", 21: "top", 7: "left", 33: "left", 55: "right", 50: "mid", 3: "mid" };
const filmHero = ({ film, name, h1, lead, actions, note }) => {
  const src = film ? `/assets/hero/${film}` : "";
  const video = film === 204 ? `<video data-end="${src}-end.jpg?v=${V}" muted playsinline preload="auto" poster="${src}.jpg?v=${V}" src="${src}.mp4?v=${V}" aria-hidden="true" tabindex="-1"></video>` : film ? `<video data-play-in-view muted${film === 7 ? "" : " loop"} playsinline preload="metadata" poster="${src}.jpg?v=${V}" src="${src}.mp4?v=${V}" aria-hidden="true" tabindex="-1"></video>` : `<video data-play-in-view muted loop playsinline preload="metadata" poster="${media}/images/studio-hero.jpg?v=${V}" aria-hidden="true" tabindex="-1"><source media="(max-width: 860px)" src="${media}/video/studio-hero-phone.mp4?v=${V}" type="video/mp4"><source src="${media}/video/studio-hero.mp4?v=${V}" type="video/mp4"></video>`;
  return `<section class="fh fh-${film || "studio"} fh--${layouts[film] || "wide"}" id="hero">${video}<div class="fh-in"><div class="fh-title"><p class="fh-name">${name}</p><h1>${h1.split("|").map((part) => `<span class="fh-part">${words(part)}</span>`).join(" ")}</h1></div><div class="fh-side"><p class="fh-lead">${lead.split(" ").map((w, i) => `<span style="--i:${i}">${w}</span>`).join(" ")}</p><div class="fh-actions">${actions}</div>${note ? `<small>${note}</small>` : ""}</div></div></section>`;
};
const shapes = { "services/ai-mlops": "test", "services/ai-automation": "agents", "services/cloud-finops": "cost", "services/cloud-security": "safe", "services/devops-observability": "run", "services/website-digital-presence": "web", "lead-capture-follow-up": "lead", "trust-compliance": "trust", "growth-control-os": "grow", "get-growing": "all" };
for (const [file, p] of Object.entries(pages)) {
  const list = p.body.find(([kind]) => kind === "list");
  if (list) list[1].shape = shapes[file.replace("/index.html", "")];
  const old = fs.readFileSync(file, "utf8");
  const hero = filmHero({ film: films[file], name: esc(p.name) + (p.kind ? ` <small>${p.kind}</small>` : ""), h1: p.h1, lead: p.lead, actions: `<a class="btn btn-primary" href="${contact(p.svc)}">${p.cta}</a>${p.film ? '<a class="btn btn-light" href="#films">Watch the samples</a>' : ""}` });
  const work = p.scene && p.svc ? `<section class="section in-work"><div class="container in-split"><div><h2>See it at work</h2><p class="in-lead">${p.work}</p></div><div class="sv in-scene" style="display:block" data-scene>${scene(p.scene)}</div></div></section>\n` : "";
  const wall = p.film ? `<video class="in-wall" data-play-in-view muted loop playsinline preload="none" poster="${media}/images/ad-wall.jpg" src="${media}/video/ad-wall.mp4" aria-hidden="true" tabindex="-1"></video>` : "";
  const end = `<section class="section ea-final-cta${p.film ? " has-wall" : ""}">${wall}<div class="container"><div class="ea-final-panel"><div><h2>${p.end[0]}</h2><p>${p.end[1]}</p></div><div class="ea-final-action"><a class="btn btn-primary" href="${contact(p.svc)}">Talk to us for free</a>${book}<span>We reply within one business day.</span></div></div></div></section>`;
  let out = head(p, canonical(old), old) + `<main>\n${hero}\n${work}${p.body.map(([k, d]) => S[k](d)).join("\n")}\n${end}\n</main>` + tail;
  fs.writeFileSync(file, out);
}
// Legal pages: wording untouched, only the shell changes.
for (const [file, p] of Object.entries({ "privacy.html": { title: "Privacy Policy | AICloudStrategist", desc: "What we collect through this website, why we collect it and how to contact us about your data." }, "terms.html": { title: "Terms of Use | AICloudStrategist", desc: "Terms for visitors and clients who use the AICloudStrategist website and request services." } })) {
  const old = fs.readFileSync(file, "utf8");
  const main = old.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1];
  const h1 = main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1];
  const lead = main.match(/<\/h1>\s*<p[^>]*>([\s\S]*?)<\/p>/)[1];
  const rest = main.slice(main.indexOf("</section>") + 10).replace(/<\/?(section|div)[^>]*>/g, "").replace(/<span class="tag">[^<]*<\/span>/g, "");
  if (/in-legal/.test(old)) { fs.writeFileSync(file, old.replace(/<footer class="aics-global-footer"[\s\S]*?<\/footer>/, () => footer).replace(/\?v=2026122\d\w*/g, `?v=${V}`).replace(/\s*<link[^>]*robot\.css[^>]*>\s*<script[^>]*robot\.js[^>]*><\/script>/, "").replace("</head>", `${robot}\n</head>`).replace(/(<script type="application\/ld\+json">[\s\S]*?<\/script>\s*)+/, () => `${facts(p, canonical(old))}\n`)); continue; }
  fs.writeFileSync(file, head(p, canonical(old), old) + `<main>\n<section class="conversion-hero ea-hero"><div class="container"><div class="ea-hero-copy"><h1>${h1}</h1><p class="ea-hero-lead">${lead}</p></div></div></section>\n<section class="section" style="padding-top:0"><div class="container"><div class="in-legal">${rest}</div></div></section>\n</main>` + tail);
}
// The site serves these two at addresses without ".html", from twin files.
for (const name of ["privacy", "terms"]) fs.copyFileSync(`${name}.html`, name);
for (const [file, p] of Object.entries({
  "404.html": { title: "Page not found | AICloudStrategist", desc: "This page is not available.", h1: "This page is not here.", lead: "It may have moved. Go back to the home page, or tell us what you were looking for.", a: ["Go to home page", "/"], b: ["Talk to us", "/contact.html"], robots: "noindex, nofollow" },
  "thank-you.html": { title: "Thank you | AICloudStrategist", desc: "We have received your message.", h1: "Thank you. We have your message.", lead: "We reply within one business day.", a: ["Back to home", "/"], b: ["See our services", "/#what-we-do"], robots: "noindex, follow", after: S.steps({ h: "What happens next", items: [["We read it", "We look at what you need and where to begin."], ["We reply", "You get a next step, or a question if something is not clear."], ["You decide", "Work starts only after you agree to the scope and the fee in writing."]] }) },
})) {
  const old = fs.readFileSync(file, "utf8");
  const url = (old.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || `https://aicloudstrategist.com/${file.replace(".html", "")}`;
  fs.writeFileSync(file, head(p, url, "").replace("index, follow, max-image-preview:large", p.robots) + `<main>\n<section class="conversion-hero ea-hero"><div class="container"><div class="ea-hero-copy"><h1>${p.h1}</h1><p class="ea-hero-lead">${p.lead}</p><div class="actions ea-hero-actions"><a class="btn btn-primary" href="${p.a[1]}">${p.a[0]}</a><a class="btn btn-light" href="${p.b[1]}">${p.b[0]}</a></div></div></div></section>\n${p.after || ""}\n</main>` + tail);
}
const homeFaq = [
  ["What will it cost?", "It depends on the work. The first conversation is free. You get the scope and the fee in writing, and nothing starts until you agree."],
  ["Is my data safe with you?", "We ask only for what the work needs and sign an NDA before you share anything confidential. We delete our working copies when you ask. Please never send passwords through this website."],
  ["What if I do not know which service I need?", "That is fine. Tell us what is going wrong or taking too long. We will suggest where to start, even if the answer is that you do not need AI."],
  ["Will I have to change the tools I use?", "Usually not. We work with the systems you already have and suggest replacing one only when it is unsafe or cannot do the job."],
  ["What happens when the work is finished?", "You get instructions and a proper handover. If you want us to keep watching it, we agree that separately."],
];
const faqBlock = `<!-- faq -->${S.faq({ h: "Questions people ask first", items: homeFaq }).replace('class="section"', 'class="section hp-faq" id="faq"')}<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: homeFaq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) })}</script><!-- /faq -->`;
// Pages with their own markup: same footer, look file and versions.
for (const file of ["contact.html", "index.html"]) {
  let t = fs.readFileSync(file, "utf8");
  t = t.replace(/<section class="(conversion-hero ea-hero|subhero|fh )[\s\S]*?<\/section>/, () => filmHero(file === "index.html"
    ? { film: films[file], name: "Enterprise AI, growth and creative", h1: "Who is watching|your AI?", lead: "One wrong answer or one leak, and you pay for it. We test your AI before launch and keep watch after.", actions: '<a class="btn btn-primary" href="/contact.html">Talk to us for free</a>' + book }
    : { film: films[file], name: "Contact", h1: "Tell us what you need.", lead: "Write a few lines and we will reply within one business day. The first conversation is free.", actions: '<a class="btn btn-primary" href="#contactForm">Write to us</a>' + book }));
  if (file === "index.html" && !t.includes("/js/hero-face.js")) t = t.replace("</head>", `<script defer src="/js/hero-face.js?v=${V}"></script>\n</head>`);
  if (file === "index.html") t = t.replace(/\s*<!-- faq -->[\s\S]*?<!-- \/faq -->/, "").replace(/\s*<section class="section ea-final-cta" id="final-cta">/, (m) => `\n\n    ${faqBlock}${m}`);
  if (!t.includes("/js/inner-pages.js")) t = t.replace("</head>", `<script defer src="/js/inner-pages.js?v=${V}"></script>\n</head>`);
  t = t.replace(/\s*<script[^>]*hero-orb\.js[^>]*><\/script>/, "");
  t = t.replace(/<footer class="aics-global-footer"[\s\S]*?<\/footer>/, () => footer).replace(/site-navigation\.(css|js)\?v=[\w-]+/g, `site-navigation.$1?v=${V}`).replace(/(hero-orb|inner-pages|hero-face)\.js\?v=[\w-]+/g, `$1.js?v=${V}`).replace(/homepage-enterprise\.css\?v=[\w-]+/g, `homepage-enterprise.css?v=${V}`).replace(/\s*<link[^>]*fonts\.(googleapis|gstatic)[^>]*>/g, "");
  t = t.replace(/\s*<link[^>]*robot\.css[^>]*>\s*<script[^>]*robot\.js[^>]*><\/script>/, "");
  t = t.replace(/\s*<link rel="stylesheet" href="\/css\/site-look\.css[^>]*>/, "").replace("</head>", `<link rel="stylesheet" href="/css/site-look.css?v=${V}">\n${robot}\n</head>`);
  if (!t.includes('rel="icon"')) t = t.replace("</head>", '<link rel="icon" href="/favicon.svg?v=ae1" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/assets/brand/aics-touch-icon.png?v=ae1">\n</head>');
  t = t.replace(/aics-analytics-shim\.js(\?v=\w+)?/, `aics-analytics-shim.js?v=${V}`);
  fs.writeFileSync(file, t);
}
