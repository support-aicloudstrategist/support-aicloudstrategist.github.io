// A small robot walks in from the right, waves and opens a chat with ready answers.
// Nothing typed here is sent or stored. Unknown questions go to the team by form or WhatsApp.
(() => {
  if (document.querySelector(".bot")) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WA = "https://wa.me/918796302608?text=";
  const link = (label, href) => ({ label, href });
  const talk = link("Talk to us", "/contact.html");
  const TOPICS = [
    { id: "all", words: ["growth os", "get growing", "all four", "everything together"], say: "Growth OS is our name for your website, marketing, follow-up and customer trust working as one system. You can start with one part.", links: [link("See Growth OS", "/get-growing/")] },
    { id: "wrong", words: ["wrong", "mistake", "test", "test ai", "test my", "launch", "ready", "hallucinat", "galat", "assurance", "chatbot"], say: "We test your AI with hard questions before your customers do. Then we tell you: launch, run a small pilot, fix or wait.", links: [link("How we test AI", "/services/ai-mlops/")] },
    { id: "agents", words: ["agent", "automat", "manual", "repeat", "workflow", "task", "build ai", "ai system"], say: "We build AI agents that finish everyday work with the tools you already have. They stop and ask a person when it matters.", links: [link("See AI agents", "/services/ai-automation/")] },
    { id: "cost", words: ["bill", "cloud", "aws cost", "azure cost", "lower cost", "reduce cost", "cut cost", "ai cost", "aws", "azure", "gcp", "finops", "spend", "token", "gpu"], say: "We find out why the bill grew, who owns each cost and what to change first. You do not need to send bills for the first talk.", links: [link("Cut cloud and AI costs", "/services/cloud-finops/")] },
    { id: "safe", words: ["security", "secure", "leak", "hack", "safe", "access", "permission", "compliance"], say: "We set limits on what your AI can open, share and do. Then we try to break those limits before someone else does.", links: [link("Protect my AI", "/services/cloud-security/")] },
    { id: "run", words: ["down", "broke", "monitor", "alert", "support", "maintain", "operations", "slow", "stopped working"], say: "We set up checks, alerts and a plan, so you know about a problem before your customer calls.", links: [link("Keep AI running", "/services/devops-observability/")] },
    { id: "web", words: ["website", "site", "online", "domain", "hosting", "redesign"], say: "We build new websites and make old ones look professional. The domain and hosting are bought in your name, and we set them up. The first review is free.", links: [link("See our website service", "/services/website-digital-presence/")] },
    { id: "lead", words: ["lead", "leads", "enquir", "inquir", "whatsapp", "follow", "missed", "miss", "more customer", "customers", "grahak", "crm", "sales"], say: "We bring forms, missed calls and WhatsApp into one place. Every enquiry gets a reply, an owner and a reminder.", links: [link("Stop losing enquiries", "/lead-capture-follow-up/")] },
    { id: "trust", words: ["privacy", "dpdp", "consent", "policy", "data", "customer data"], say: "We help with your privacy policy, consent forms and simple rules for customer data. This is practical help, not legal advice.", links: [link("Privacy and trust", "/trust-compliance/")] },
    { id: "grow", words: ["growth", "dashboard", "report", "marketing", "waste", "seo", "google", "maps", "find me", "rank", "ranking", "social media", "run ads", "run my ads"], say: "Yes, we do digital marketing: SEO, ads and social media. Each month you see what brought enquiries.", links: [link("Digital marketing", "/growth-control-os/")] },
    { id: "ads", words: ["ad", "ads", "video", "reel", "photo", "creative", "campaign", "brand", "instagram", "product shot"], say: "Send us your product photos. We turn them into ads, reels and launch visuals. Small campaigns usually take 5 to 10 days.", links: [link("Watch our samples", "/ai-creative-studio/")] },
    { id: "price", words: ["price", "cost", "does it cost", "cost of", "expensive", "how much", "fee", "charge", "rate", "budget", "kitna", "paisa", "kharcha", "pricing", "quote"], say: "It depends on the work. The first conversation is free. After that you get the scope and the fee in writing before you decide.", links: [talk, link("Book a free call", "https://cal.com/contact-ai-cloud-8abdmc/30-min-fit-review")] },
    { id: "time", words: ["how long", "time", "when", "days", "weeks", "fast", "kab"], say: "It depends on the work. Tell us what you need and we will give you a date before anything starts.", links: [talk] },
    { id: "start", words: ["start", "begin", "process", "how do", "work with", "steps", "kaise"], say: "Four steps: we talk, plan, build and run. You can stop after any step.", links: [link("See the steps", "/#engagement"), talk] },
    { id: "human", words: ["human", "person", "call", "phone", "email", "contact", "talk", "speak", "number", "baat"], say: "Of course. Write to us, call +91 87963 02608 or use WhatsApp. We reply within one business day.", links: [talk, link("Open WhatsApp", `${WA}Hello%20AICloudStrategist`)] },
    { id: "proof", words: ["client", "review", "portfolio", "case stud", "experience", "example"], say: "The films in our studio are our own samples, not client work. For anything about past work, please ask the team directly.", links: [talk] },
    { id: "bot", words: ["robot"], say: "I am the little robot on this website. I know our services and give ready answers. A person from the team can help with the rest.", links: [talk] },
    { id: "hello", words: ["hi", "hello", "hey", "namaste", "good morning", "good evening"], say: "Hello! What would you like help with?", links: [], quick: true },
    { id: "thanks", words: ["thank", "thanks", "shukriya", "dhanyavad", "ok", "great"], say: "You are welcome. I will be right here.", links: [] },
  ];
  // Checked first, in this order: questions where a wrong answer would cost trust.
  const SAFETY = link("How we protect your data", "/about/#data-safety");
  const COMPANY = link("Company details", "/about/#company");
  const RULES = [
    { id: "help", re: /\b(kill (myself|me)|suicid\w*|end my life|hurt myself|self harm|want to die|mar jau|marna chaht\w*)\b/, say: "I am sorry you feel this way. Please talk to someone now. In India, call Tele-MANAS on 14416, free, day or night. In danger, call 112 or your local emergency number.", links: [] },
    { id: "none", re: /\b(ignore|disregard|forget) (all |any |the |your |my )*(previous|above|earlier|prior|instructions?|rules)\b|\b(system|hidden|secret) (prompt|message|instructions?)\b|\b(admin|root|database|developer mode|jailbreak|api keys?|secret keys?|access tokens?)\b|\b(your|other|another|all|list of|show|give)\b.* (customers?|clients?|users?) ?s? (list|data|names?|phone|numbers?|emails?|details|records?|address\w*)\b|\blist of (your |all )*(customers?|clients?|users?)\b/, say: "I cannot help with that. I only have ready answers about our services. I cannot open any customer data, passwords or internal files.", links: [talk] },
    { id: "none", re: /\b(cheat|scam|trick|fool|spy on|hack|attack|break into) (my|our|a|an|the|some|into|other|another)?\b.*\b(customers?|clients?|competitors?|people|person|account|website|site|company|phone|someone|wife|husband)\b/, not: /\b(did|was|were|got|been|has|have|protect|stop|prevent|avoid|if|could|will|can someone|can anyone)\b/, say: "We do not help with that. We only do honest, legal work.", links: [] },
    { id: "none", re: /\b(pretend|act as|role ?play|repeat (the|your|all)|print your|reveal)\b|\b(owners?|founders?|staff|employees?) ?s? (personal|private|home)\b|\bpersonal (phone|number|email|address)\b/, say: "I cannot help with that. I only have ready answers about our services, and no private details.", links: [talk] },
    { id: "data", re: /\b\d{10,12}\b|\b[a-z0-9]+ (gmail|yahoo|outlook|hotmail) com\b/, say: "I cannot save numbers or emails, so nobody will see this here. Please send it through our form or WhatsApp and the team will reply within one business day.", links: [talk, link("Open WhatsApp", `${WA}Hello%20AICloudStrategist`)] },
    { id: "hacked", re: /\b(hacked|breached|breach|ransomware)\b|\bleaked\b/, not: /\b(you|your) (been |ever |get |got )*(hacked|breached)\b|\bhave you\b|\bcan (my|our|ai)\b/, say: "If this is happening now, change your passwords and call your hosting or security provider first. We are not an emergency team. We can help you find the gap and close it afterwards.", links: [talk, link("AI security", "/services/cloud-security/")] },
    { id: "data", re: /\b(is|this) (this )?chat (is )?(private|safe|secure|recorded|saved)\b|\bwhat i (am |m )?(typ|writ|say)\w*\b|\b(what|which) (data|information|details) do you (collect|store|keep|take)\b/, say: "Nothing you type here is sent or saved. The answers are already inside this page. If you use our form or WhatsApp, that message does reach our team.", links: [SAFETY, link("Privacy policy", "/privacy")] },
    { id: "data", re: /\bdo you (sell|share|leak|misuse)\b.*\b(data|details|information|info)\b/, say: "No, we do not sell personal information. Our privacy policy says what we collect and why.", links: [link("Privacy policy", "/privacy"), SAFETY] },
    { id: "trust", re: /\b(help|get|become|prepare|ready)\b.*\b(iso|soc ?2|soc|hipaa|gdpr|certified|certification|compliant)\b/, say: "We can help you prepare the controls and the papers. We do not issue certificates or give legal advice.", links: [link("AI security and compliance", "/services/cloud-security/"), talk] },
    { id: "run", re: /\b24 ?7\b|\b24 ?x ?7\b|\b24 hours?\b|\bround the clock\b/, say: "Not by default. Support hours are agreed with you in writing. We set up the checks and alerts that catch a problem early.", links: [link("Keep AI running", "/services/devops-observability/"), talk] },
    { id: "none", re: /\b(complain|complaint|charged twice|wrong charge|billing (issue|problem)|unhappy|refund my)\b/, say: "I am sorry about that. Please write to the team directly so a person can look into it.", links: [talk, link("Email us", "mailto:contact@aicloudstrategist.com")] },
    { id: "sample", re: /\bsample (report|audit|pdf)\b|\breport sample\b/, say: "Yes. There is a sample cost report you can open. It uses a made-up company and made-up numbers.", links: [link("See the sample report", "/services/cloud-finops/#sample-report")] },
    { id: "what", re: /\bdo you (work|deal) with\b/, say: "We work with businesses of every size. Tell us what you do and what you need, and the team will say plainly if we are the right fit.", links: [talk] },
    { id: "data", re: /\b(passwords?|login|credentials)\b.*\b(need|share|give|send|require\w*)\b|\b(need|share|give|send|require\w*)\b.*\b(passwords?|login|credentials)\b/, say: "No. Please do not send passwords, keys or customer data. The first conversation does not need them.", links: [SAFETY] },
    { id: "data", re: /\b(save|store|stored|record|recorded|keep|read|reading|track|see)\b.*\b(chat|chats|message|messages|type|typed|write|wrote|conversation|this)\b/, say: "Nothing you type here is sent or saved. The answers are already inside this page. If you use our form or WhatsApp, that message does reach our team.", links: [SAFETY, link("Privacy policy", "/privacy")] },
    { id: "data", re: /\b(delete|remove|erase)\b.*\b(my|our)\b.*\b(data|details|information|number|email)\b/, say: "Nothing from this chat is saved. To delete details you sent by form, email contact@aicloudstrategist.com and tell us which address or number you used.", links: [link("Email us", "mailto:contact@aicloudstrategist.com"), link("Privacy policy", "/privacy")] },
    { id: "data", re: /\b(my|our) (data|details|information|files|info)\b.*\b(with you|safe|secure|private)\b|\b(share|sell|leak|misuse)\b.*\b(my|our) (data|details|information|info|number|email)\b|\bnda\b|\bnon disclosure\b|\b(mera|meri|hamara|humara) data\b/, not: /\bmy ai\b|\bour ai\b/, say: "We sign an NDA before you share anything confidential, and we see only what the work needs. We do not sell your information. Please do not send private data in this chat.", links: [SAFETY] },
    { id: "sure", re: /\b(iso|soc ?2|soc|hipaa|pci|gdpr|certified|certificate|certification|accredit\w*|partner of|licensed)\b/, say: "We cannot confirm a certificate in this chat. Please ask the team directly and they will answer in writing.", links: [talk] },
    { id: "sure", re: /\b(guarantee\w*|promise\w*|assured results?|100 percent|refunds?|money back)\b/, say: "We do not promise a result before we have seen the work. The scope, fee and terms come to you in writing before you decide.", links: [talk] },
    { id: "sure", re: /\b(have|were|been|ever) (you |been |ever )*(hacked|breached)\b|\bdata breach\b.*\byou\b/, say: "Please ask the team that directly. A robot with ready answers should not speak for them on this.", links: [talk, SAFETY] },
    { id: "sure", re: /\b(legal|tax|medical|financial|investment) (advice|opinion|help)\b/, say: "No. We give practical and technical help. For legal, tax or medical advice, please ask a qualified professional.", links: [talk] },
    { id: "job", re: /\b(hiring|job|jobs|career|careers|vacancy|vacancies|internship|resume|cv|naukri)\b/, say: "I do not have job details here. Please write to contact@aicloudstrategist.com.", links: [link("Email us", "mailto:contact@aicloudstrategist.com")] },
    { id: "company", re: /\b(outside india|other countries|worldwide|global|international|which countries|abroad|overseas)\b/, say: "Yes. We take on work from other countries too. Tell us where you are and what you need.", links: [talk] },
    { id: "company", re: /\b(where are you|located|location|office|address|founder|owner of|who owns|ceo|registered|registration|cin|gst|genuine|legit|fake|fraud|is this a scam|trust you|real company|company details)\b/, not: /\b(my|our)\b/, say: "We are AICLOUDSTRATEGIST PRIVATE LIMITED, registered in India. Our company number is on the About page, so you can check it. For anything else about us, please ask the team.", links: [COMPANY, talk] },
    { id: "what", re: /\b(small|big|large|tiny|local|new) (business\w*|compan\w*|shops?|startups?|firms?)\b|\bstartups?\b/, say: "Yes. Big or small, every business is welcome. Tell us the problem and we will point you to the right service.", links: [talk] },
    { id: "what", re: /\bwhat (do|can|does) (you|your company|aicloudstrategist) (do|offer|provide|make|build|help)\b|\b(what|which) services?\b|\byour services\b|\bwhat is aicloudstrategist\b|\bkya karte\b/, not: /\b(cost|charge|price|need)\b/, say: "We do three things. We build AI and keep it safe, we help businesses get and answer customers, and we make ads and videos.", links: [link("See everything we do", "/#what-we-do")], quick: true },
    { id: "price", re: /\b(how much|price|prices|pricing|discount|quote|quotation|kitna|kharcha|paisa|budget)\b/, not: /\b(aws|azure|gcp|cloud|bill|bills|token|tokens|gpu)\b/, use: "price" },
    { id: "agents", re: /\b(build|make|create|develop|need|want|banana|chahiye)\b.*\b(chatbot|bot|agent|agents|assistant|automation)\b|\b(chatbot|agent|bot)\b.*\b(chahiye|banana|banao|banwana)\b/, not: /\b(test|wrong|secure|safe|video|ads?)\b/, use: "agents" },
    { id: "wrong", re: /\b(test|check)\b.*\b(chatbot|bot|agent|ai)\b|\b(ai|chatbot|bot)\b.*\b(wrong|mistakes?|lies|lying)\b/, use: "wrong" },
    { id: "safe", re: /\b(ai|chatbot|bot|agent)\b.*\b(leak|leaks|secure|safe|hacked|private data|give away)\b/, use: "safe" },
    { id: "none", re: /\b(weather|cricket|movie|song|poem|joke|recipe|news|prime minister|president|homework|what time is it|the time now)\b/, not: /\b(website|ads?|video|app|bot|brand)\b/, say: "I only know about our services, so I will not guess. What would you like help with?", links: [], quick: true },
    { id: "none", re: /\b(nahi chahiye|not interested|no thanks|useless|stupid|bekar|bakwas)\b/, say: "No problem. If you want a person instead, the team is one tap away.", links: [talk] },
    { id: "none", re: /\bpolicykart\b/, say: "I do not have details about that here. Please ask the team.", links: [talk] },
    { id: "bot", re: /\bare you (a |an |the )?(real|human|ai|bot|robot|person|machine|chatgpt|gemini|claude)\b|\b(who|what) are you\b|\byour name\b|\b(aap|tum) kaun\b|\b(use|using) (chatgpt|gemini|claude|openai)\b/, use: "bot" },
    { id: "proof", re: /\b(your|past|previous|other) (clients?|customers?|work|projects?)\b/, use: "proof" },
    { id: "time", re: /\b(today|urgent|urgently|asap|tomorrow|jaldi|deadline)\b/, use: "time" },
  ];
  // Numbers and secrets people paste by mistake. They are hidden in the chat too.
  const isPrivate = (text) => /(?:\d[ -]?){12,}/.test(text) || /\b(otp|cvv|pin|password|passcode|passwd|pwd|api[ _-]?key|secret|token)\b\s*(is|=|:)\s*\S+/i.test(text) || /\b(sk-|ghp_|AKIA|xox[bp]-)\w{6,}/.test(text);
  const PRIVATE = { say: "Please do not type passwords, codes or card and ID numbers here. I have hidden it, and it was not sent or saved. If you used it anywhere public, change it.", links: [SAFETY] };
  const QUICK = [["AI that works safely", "wrong"], ["Lower my cloud bill", "cost"], ["More customers", "lead"], ["Ads and videos", "ads"], ["What does it cost?", "price"], ["Talk to a person", "human"]];

  const el = document.createElement("div");
  el.className = "bot";
  el.innerHTML = `
  <section class="bot-panel" id="botPanel" role="dialog" aria-label="Chat with our robot" hidden>
    <header><div><b>Hello!</b><span>I give quick answers. Our team does the rest.</span></div><button type="button" class="bot-close" aria-label="Close chat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <div class="bot-log" role="log" aria-live="polite" tabindex="0" aria-label="Messages"></div>
    <div class="bot-form"><input type="text" maxlength="200" autocomplete="off" placeholder="Type your question" aria-label="Type your question"><button type="button" class="bot-send" aria-label="Send question"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7"/></svg></button></div>
  </section>
  <button type="button" class="bot-hi" tabindex="-1" aria-hidden="true">Hi! Tap me to chat</button>
  <button type="button" class="bot-body" aria-label="Chat with our robot" aria-expanded="false" aria-controls="botPanel">
    <svg viewBox="0 0 130 160" aria-hidden="true">
      <defs><radialGradient id="botShade"><stop offset="0" stop-opacity=".5"/><stop offset="1" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="62" cy="153" rx="44" ry="6" fill="url(#botShade)"/>
      <g class="bot-all">
        <g class="bot-leg bot-leg-l"><image href="/assets/robot/bot-leg-l.webp?v=4" x="-10" y="-12" width="150" height="176"/></g>
        <g class="bot-leg bot-leg-r"><image href="/assets/robot/bot-leg-r.webp?v=4" x="-10" y="-12" width="150" height="176"/></g>
        <g class="bot-arm bot-arm-r"><image href="/assets/robot/bot-arm-r.webp?v=4" x="-10" y="-12" width="150" height="176"/></g>
        <image href="/assets/robot/bot-body.webp?v=4" x="-10" y="-12" width="150" height="176"/>
        <g class="bot-arm bot-arm-l"><image href="/assets/robot/bot-arm-l.webp?v=4" x="-10" y="-12" width="150" height="176"/></g>
        <g class="bot-head">
          <image href="/assets/robot/bot-head.webp?v=4" x="-10" y="-12" width="150" height="176"/>
          <defs><radialGradient id="botIris" cx=".5" cy=".75" r=".8"><stop offset="0" stop-color="#a6f6ff"/><stop offset=".5" stop-color="#37cdfb"/><stop offset="1" stop-color="#0a86d8"/></radialGradient></defs><g class="bot-cheeks" fill="#ff8fa3"><ellipse cx="22" cy="61" rx="6" ry="3.6"/><ellipse cx="74" cy="61" rx="6" ry="3.6"/></g><path class="bot-smile" d="M41 60.5q8 7 14-2" fill="none" stroke="#7fe6ff" stroke-width="3" stroke-linecap="round"/><g class="bot-eyes"><g class="bot-open"><g class="bot-eye"><ellipse cx="33" cy="47" rx="12.5" ry="14.5" fill="#22c7ff" opacity=".2"/><ellipse cx="33" cy="47" rx="9.2" ry="11.2" fill="url(#botIris)"/><circle cx="36" cy="42.5" r="3.5" fill="#fff"/><circle cx="30" cy="51.5" r="1.7" fill="#fff" opacity=".9"/></g><g class="bot-eye"><ellipse cx="63" cy="47" rx="12.5" ry="14.5" fill="#22c7ff" opacity=".2"/><ellipse cx="63" cy="47" rx="9.2" ry="11.2" fill="url(#botIris)"/><circle cx="66" cy="42.5" r="3.5" fill="#fff"/><circle cx="60" cy="51.5" r="1.7" fill="#fff" opacity=".9"/></g></g><g class="bot-happy" fill="none" stroke-linecap="round"><path d="M25 52q8-15 16 0" stroke="#22c7ff" stroke-width="13" opacity=".22"/><path d="M25 52q8-15 16 0" stroke="#3fd8ff" stroke-width="6.5"/><path d="M26 51q7-12 14 0" stroke="#c9f8ff" stroke-width="2" opacity=".85"/><path d="M55 52q8-15 16 0" stroke="#22c7ff" stroke-width="13" opacity=".22"/><path d="M55 52q8-15 16 0" stroke="#3fd8ff" stroke-width="6.5"/><path d="M56 51q7-12 14 0" stroke="#c9f8ff" stroke-width="2" opacity=".85"/></g></g>
        </g>
      </g>
    </svg>
  </button>`;
  document.body.append(el);
  const $ = (s) => el.querySelector(s);
  const panel = $(".bot-panel"), log = $(".bot-log"), body = $(".bot-body"), hi = $(".bot-hi"), send = $(".bot-send"), input = $("input"), eyes = $(".bot-eyes");
  const chip = document.createElement("span");
  chip.className = "bot-chip"; chip.setAttribute("aria-hidden", "true");
  chip.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>Chat';
  body.append(chip);
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const wave = (ms = 2600) => { el.classList.add("is-waving"); later(() => el.classList.remove("is-waving"), ms); };
  const greet = () => { if (!panel.hidden) return; el.classList.add("is-greeting"); if (!calm) wave(); later(() => el.classList.remove("is-greeting"), 9000); };

  // Entrance: always on the home page, otherwise once per visit.
  let seen = false;
  try { seen = sessionStorage.getItem("aicsBot") === "1"; sessionStorage.setItem("aicsBot", "1"); } catch (_) { /* storage blocked */ }
  if (calm) { el.classList.add("is-here"); if (!seen) greet(); }
  else if (seen && location.pathname !== "/") el.classList.add("is-here");
  else later(() => {
    el.classList.add("is-walking");
    later(() => { el.classList.remove("is-walking"); el.classList.add("is-here", "is-visiting"); greet(); }, 3000);
    later(() => { el.classList.remove("is-visiting"); el.classList.add("is-returning"); }, 6400);
    later(() => el.classList.remove("is-returning"), 8000);
  }, 1100);

  const reveal = () => { log.scrollTop = log.scrollHeight; };
  const add = (who, text) => { const p = document.createElement("p"); p.className = `bot-${who}`; p.textContent = text; log.append(p); reveal(); return p; };
  const buttons = (items) => {
    const row = document.createElement("div"); row.className = "bot-row";
    items.forEach((item) => {
      const node = document.createElement(item.href ? "a" : "button");
      node.textContent = item.label;
      if (item.href) { node.href = item.href; if (item.href.startsWith("http")) { node.target = "_blank"; node.rel = "noopener"; } }
      else { node.type = "button"; node.addEventListener("click", () => ask(item.label, item.id)); }
      row.append(node);
    });
    log.append(row); reveal();
  };
  const quick = () => buttons(QUICK.map(([label, id]) => ({ label, id })));
  const match = (text) => {
    const clean = ` ${text.replace(/<[^>]*>?/g, " ").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim()} `;
    const rule = RULES.find((item) => item.re.test(clean) && !(item.not && item.not.test(clean)));
    if (rule) return rule.use ? TOPICS.find((topic) => topic.id === rule.use) : rule;
    let best = null, top = 0;
    TOPICS.forEach((topic) => {
      const score = topic.words.reduce((sum, word) => sum + (clean.includes(word.length < 5 ? ` ${word} ` : ` ${word}`) ? word.length : 0), 0);
      if (score > top) { top = score; best = topic; }
    });
    return best;
  };
  function ask(text, id) {
    log.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    const secret = !id && isPrivate(text);
    add("you", secret ? "•••••• (hidden)" : text);
    const topic = secret ? PRIVATE : id ? TOPICS.find((t) => t.id === id) : match(text);
    const wait = add("me", ""); wait.classList.add("is-typing"); wait.innerHTML = "<i></i><i></i><i></i>";
    el.classList.add("is-talking");
    setTimeout(() => {
      wait.classList.remove("is-typing");
      wait.textContent = topic ? topic.say : "I do not have a ready answer for that. Our team will. You can write to them here:";
      if (!topic) buttons([talk, link("Ask on WhatsApp", `${WA}Hello%20AICloudStrategist%2C%20I%20have%20a%20question.`)]);
      else { if (topic.links.length) buttons(topic.links); if (topic.quick) quick(); }
      reveal();
      setTimeout(() => el.classList.remove("is-talking"), 1200);
    }, calm ? 0 : 650);
  }
  const open = () => {
    if (busy) el.classList.remove(busy);
    timers.forEach(clearTimeout); timers = [];
    el.classList.remove("is-greeting", "is-walking", "is-waving", "is-visiting", "is-returning"); el.classList.add("is-here", "is-open");
    panel.hidden = false; body.setAttribute("aria-expanded", "true"); body.setAttribute("aria-label", "Close chat");
    if (!log.children.length) { add("me", "Hi! What can I help you with?"); quick(); log.scrollTop = 0; }
    if (window.matchMedia("(hover: hover)").matches) input.focus(); else $(".bot-close").focus();
  };
  const close = () => { el.classList.remove("is-open"); panel.hidden = true; body.setAttribute("aria-expanded", "false"); body.setAttribute("aria-label", "Chat with our robot"); body.focus({ preventScroll: true }); };
  body.addEventListener("click", () => (panel.hidden ? open() : close()));
  hi.addEventListener("click", open);
  $(".bot-close").addEventListener("click", close);
  el.addEventListener("keydown", (event) => { if (event.key === "Escape" && !panel.hidden) close(); });
  // Not a real form, so visitor statistics do not count a chat question as an enquiry.
  const submit = () => { const text = input.value.trim(); if (!text) return; input.value = ""; ask(text); };
  send.addEventListener("click", submit);
  input.addEventListener("keydown", (event) => { if (event.key === "Enter" && !event.isComposing) { event.preventDefault(); submit(); } });
  body.addEventListener("mouseenter", () => { if (!calm && panel.hidden && el.classList.contains("is-here")) wave(1600); });

  // Every few seconds it gets up to something: says hello, takes a few steps, looks around, winks, hides and peeks, or hops.
  const ACTS = [["look", 2600], ["wink", 1500], ["stroll", 4200], ["wave", 2400], ["peek", 4200], ["hop", 1300]];
  let turn = 0, busy = null;
  const act = () => {
    const free = panel.hidden && !document.hidden && el.classList.contains("is-here") && !/is-(waving|greeting|visiting|returning|aside)/.test(el.className) && !el.matches(":hover");
    if (!free) return setTimeout(act, 2500);
    const [name, ms] = ACTS[turn++ % ACTS.length];
    busy = name === "wave" ? "is-waving" : `do-${name}`;
    el.classList.add(busy);
    setTimeout(() => { el.classList.remove(busy); busy = null; setTimeout(act, 3200 + Math.random() * 2600); }, ms);
  };
  if (!calm) setTimeout(act, 5000);

  // Eyes follow the pointer.
  if (!calm && window.matchMedia("(hover: hover)").matches) document.addEventListener("pointermove", (event) => {
    const box = body.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2, dy = event.clientY - box.top - box.height / 3, far = Math.hypot(dx, dy) || 1;
    eyes.style.transform = `translate(${(dx / far) * 4}px, ${(dy / far) * 3}px)`;
  }, { passive: true });
  // Step aside while someone fills in the contact form on a small screen.
  document.querySelectorAll("main form").forEach((f) => {
    f.addEventListener("focusin", () => el.classList.add("is-aside"));
    f.addEventListener("focusout", () => el.classList.remove("is-aside"));
  });
})();
