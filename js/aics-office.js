(() => {
  "use strict";
  const KEY = "aics_report_token_v1", SEEN = "aics_office_seen", MARK = "aics_traffic_mark_v1", COMPANY = "aics_office_company_v1";
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = { get: (k) => { try { return sessionStorage.getItem(k) || ""; } catch { return ""; } }, set: (k, v) => { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch {} } };
  const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

  // ---------- dates and money ----------
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const plus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || "");
  const days = (a, b) => Math.round((Date.parse(b + "T00:00Z") - Date.parse(a + "T00:00Z")) / 864e5);
  const nice = (v) => {
    if (!isDay(v)) return v || "";
    const n = days(today(), v);
    if (n === 0) return "Today"; if (n === 1) return "Tomorrow"; if (n === -1) return "Yesterday";
    const d = new Date(v + "T12:00");
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) });
  };
  // "Today" becomes "today" inside a sentence, but "22 Dec" stays.
  const lower = (s) => s.replace(/^(Today|Tomorrow|Yesterday|Just)/, (w) => w.toLowerCase());
  const low = (v) => lower(nice(v));
  const ago = (v) => {
    const m = Math.round((Date.now() - Date.parse(v)) / 6e4);
    if (!(m >= 0)) return ""; if (m < 1) return "Just now"; if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60); if (h < 24) return `${plural(h, "hour")} ago`;
    return nice(iso(new Date(v)));
  };
  const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "AUD", "CAD", "SGD"];
  const money = (n, c = "INR") => {
    try { return new Intl.NumberFormat(c === "INR" ? "en-IN" : "en-US", { style: "currency", currency: c, currencyDisplay: "narrowSymbol", maximumFractionDigits: Number(n) % 1 ? 2 : 0 }).format(Number(n) || 0) + (["USD", "AUD", "CAD", "SGD"].includes(c) ? " " + c : ""); }
    catch { return `${c} ${n}`; }
  };
  const sums = (list) => { const o = {}; for (const r of list) o[r.data.currency || "INR"] = (o[r.data.currency || "INR"] || 0) + (Number(r.data.amount) || 0); return Object.entries(o); };
  const sumText = (list) => { const s = sums(list); return s.length ? s.map(([c, n]) => money(n, c)).join(" + ") : "0"; };

  // ---------- what things are called ----------
  const PAGES = {
    home: { t: "Home", i: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>' },
    customers: { t: "Customers", area: "customers", i: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 5a3.500 3.500 0 010 6.500M18 14.500c2 .8 3.200 2.600 3.500 5.500"/>' },
    projects: { t: "Projects", area: "projects", i: '<path d="M3 7h6l2 2h10v10H3z"/><path d="M9 14l2 2 4-4"/>' },
    tasks: { t: "Tasks", area: "tasks", i: '<path d="M4 6l1.500 1.500L8 5M4 13l1.500 1.500L8 12M4 20l1.500 1L8 19M12 6h8M12 13h8M12 20h8"/>' },
    money: { t: "Money", area: "money", i: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>' },
    website: { t: "Website", area: "website", i: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>' },
    files: { t: "Files", area: "files", i: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>' },
    activity: { t: "Activity", owner: 1, i: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>' },
    settings: { t: "Settings", i: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>' },
    more: { t: "More", i: '<path d="M4 7h16M4 12h16M4 17h16"/>' },
  };
  const GROUP = { activity: "Business", customers: "Work", projects: "Work", tasks: "Work", money: "Business", website: "Business", files: "Business", settings: "Account" };
  const COMPANIES = { aics: "AICloudStrategist", dst: "Digi Science Techsol" };
  const STAGES = [["new", "New", "They wrote to us, or we want to reach them"], ["contacted", "Contacted", "We have written or called"], ["talking", "In talks", "We are talking about what they need"], ["proposal", "Proposal sent", "They have our offer and price"], ["won", "Won", "They said yes"], ["lost", "Not now", "They said no, or it was not a fit"]];
  const FORMS = { "free-trust-growth-audit": "Free business review form", "dpdp-clinics-webinar": "Webinar form", "contact-form": "Contact form", contact: "Contact form", "email-capture": "Email form", "fit-review": "Review form", chatbot: "Website chat", "site-chatbot": "Website chat" };
  const OLD_STAGE = { Target: "new", Contacted: "contacted", Conversation: "talking", Proposal: "proposal", Won: "won", Lost: "lost" };
  const stageOf = (r) => OLD_STAGE[r.data.stage] || r.data.stage || "new";
  const stageName = (s) => (STAGES.find((x) => x[0] === s) || STAGES[0])[1];
  const STATES = [["on_track", "Going well", "green"], ["at_risk", "Needs care", "amber"], ["blocked", "Stuck", "red"], ["done", "Finished", "gray"]];
  const OLD_RISK = { "On track": "on_track", "At risk": "at_risk", Blocked: "blocked", Complete: "done" };
  const stateOf = (r) => r.data.state || OLD_RISK[r.data.risk] || "on_track";
  const payOf = (r) => {
    const s = String(r.data.status || "").toLowerCase();
    if (s === "paid") return "paid"; if (s === "draft") return "draft";
    return s === "overdue" || (isDay(r.data.due_date) && r.data.due_date < today()) ? "late" : "sent";
  };
  const PAY = { draft: ["Not sent yet", "gray"], sent: ["Waiting", ""], late: ["Late", "red"], paid: ["Paid", "green"] };
  const isOut = (r) => r.data.direction === "out";
  const JOBS = {
    owner: { t: "Owner", d: "Sees and changes everything, adds people.", role: "owner" },
    manager: { t: "Manager", d: "Runs all the work. Cannot add people or delete.", a: { customers: "edit", projects: "edit", money: "edit", tasks: "edit", website: "view", files: "edit" } },
    sales: { t: "Sales", d: "Customers and tasks. No money, no projects.", a: { customers: "edit", tasks: "edit", website: "view", files: "view" } },
    delivery: { t: "Project work", d: "Projects, tasks and files. No money, no new customers.", a: { projects: "edit", tasks: "edit", files: "edit" } },
    accounts: { t: "Accounts", d: "Money and tasks. Can look up customers.", a: { money: "edit", customers: "view", tasks: "edit", files: "view" } },
    log: { t: "Only write down its work", d: "Adds lines to Activity. Cannot open or change anything.", a: {}, ai: true },
    view: { t: "Only look", d: "Sees every page, changes nothing.", a: { customers: "view", projects: "view", money: "view", tasks: "view", website: "view", files: "view" } },
  };
  const jobOf = (u) => {
    if (u.role === "owner") return JOBS.owner.t;
    if (!u.access) return JOBS.view.t;
    const same = (a) => PAGE_AREAS.every((k) => (a[k] || "") === (u.access[k] || ""));
    return Object.values(JOBS).find((j) => j.a && same(j.a))?.t || "Custom";
  };
  const PAGE_AREAS = ["customers", "projects", "money", "tasks", "website", "files"];

  // ---------- data ----------
  const MODS = { crm: "customers", delivery: "projects", finance: "money", tasks: "tasks", evidence: "files", knowledge: "files", decisions: "files" };
  const S = { id: null, company: "aics", recs: {}, site: null, view: null, range: 28, who: "external", users: [], helpers: [], junk: [], web: null, audit: [], person: "", loadedAt: 0 };
  const can = (area, level = "view") => { const l = S.id?.access?.[area]; return level === "view" ? Boolean(l) : l === "edit"; };
  const owner = () => S.id?.role === "owner";

  class ApiError extends Error { constructor(m, status, code) { super(m); this.status = status; this.code = code; } }
  async function api(path, { method = "GET", body, raw, type, params = {}, blob } = {}) {
    const q = new URLSearchParams(params);
    let res;
    try {
      res = await fetch(`/api/${path}${q.size ? "?" + q : ""}`, { method, cache: "no-store", signal: AbortSignal.timeout(25000), headers: { Authorization: `Bearer ${store.get(KEY)}`, ...(body ? { "Content-Type": "application/json" } : type ? { "Content-Type": type } : {}) }, body: body ? JSON.stringify(body) : raw });
    } catch { throw new ApiError("No answer from the server. Check your internet and try again.", 0); }
    if (blob && res.ok) return res.blob();
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) throw new ApiError(data.error || "This did not work. Please try again.", res.status, data.code);
    return data;
  }
  const rec = (mod, o = {}) => api("internal-records", { ...o, params: { company: S.company, module: mod, ...(o.id ? { id: o.id } : {}), limit: 500 } });

  // Our own lists come first and are shown at once. Website, emails and older changes follow when they are ready.
  async function loadAll() {
    const run = S.run = (S.run || 0) + 1, still = () => run === S.run && S.id, params = { company: S.company };
    const later = (job, put) => job.then((x) => { if (still()) { put(x); addNew(); redraw(); } });
    if (can("website") || can("customers")) later(api("metrics", { params: { days: 90, audience: "external", ...params } }).catch((e) => ({ failed: e.message })), (x) => { S.site = x; });
    if (can("customers")) later(api("internal-mail", { params }).catch((e) => ({ items: [], message: e.message })), (x) => { S.mail = x; });
    if (owner()) later(api("internal-activity", { params }).catch((e) => ({ items: [], problem: e.message })), (x) => { S.web = x; });
    const [all, users] = await Promise.all([api("internal-records", { params: { module: "all", ...params } }), owner() ? api("internal-users").catch(() => ({ users: [] })) : null]);
    if (!still()) return;
    Object.keys(MODS).forEach((m) => { S.recs[m] = all.lists[m] || []; });
    S.recs.tasks = S.recs.tasks.filter((r) => r.data.kind === "task");
    S.audit = owner() ? all.lists.audit || [] : [];
    const everyone = users?.users || []; S.users = everyone.filter((u) => u.kind !== "ai"); S.helpers = everyone.filter((u) => u.kind === "ai");
    S.loadedAt = Date.now(); S.ready = true;
    addNew();
  }
  // Never redraws under someone's hands: it waits until an open form is closed or typing is over.
  function redraw() {
    if (!S.ready) return;
    if (dlg.open || $("#page").contains(document.activeElement) && /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) { S.dirty = true; return; }
    S.dirty = false; draw();
  }
  function addNew() {
    if (!S.recs.crm || !can("customers")) return;
    S.recs.crm = S.recs.crm.filter((r) => !r.lead); S.junk = [];
    // Messages from the website become customers in "New" until someone touches them.
    const known = new Set(S.recs.crm.map((r) => r.id));
    for (const l of S.site?.leads?.items || []) {
      if (known.has(l.contact_id)) continue;
      (l.junk ? S.junk : S.recs.crm).push({ id: l.contact_id, lead: true, version: 0, updated_at: l.submitted_at, created_at: l.submitted_at, data: { title: l.company || l.name || l.email, contact_name: l.name, email: l.email.includes("@") ? l.email : "", phone: l.phone || (l.email.includes("@") ? "" : l.email), stage: "new", source: FORMS[l.source] || "Website", need: [l.service, l.need, l.message, l.website].filter((x) => x && x !== "Not specified").join("\n"), written_at: l.submitted_at } });
    }
    // Someone who emailed us and is not a customer yet becomes one in "New". Known people keep their own card.
    const emails = new Set(S.recs.crm.map((r) => String(r.data.email || "").toLowerCase()).filter(Boolean)), ids = new Set(S.recs.crm.map((r) => r.id));
    for (const m of S.mail?.items || []) {
      if (emails.has(m.email) || ids.has(m.person_id)) continue;
      emails.add(m.email);
      (m.junk ? S.junk : S.recs.crm).push({ id: m.person_id, lead: true, version: 0, updated_at: m.received_at, created_at: m.received_at, data: { title: m.name || m.email, contact_name: m.name, email: m.email, stage: "new", source: "Email", need: [m.subject, m.preview].filter(Boolean).join("\n"), written_at: m.received_at } });
    }
  }
  const mailsOf = (r) => { const e = String(r.data.email || "").toLowerCase(); return (S.mail?.items || []).filter((m) => m.person_id === r.id || (e && m.email === e)); };
  // An email that came after we last dealt with this customer.
  const newMail = (r) => { const m = !r.lead && mailsOf(r)[0]; return m && Date.parse(m.received_at) > Date.parse(r.data.mail_seen || r.created_at) ? m : null; };
  const find = (mod, id) => S.recs[mod]?.find((r) => r.id === id);
  async function save(mod, id, data, old) {
    try {
      const out = await rec(mod, { method: "POST", body: { ...(id ? { id } : {}), data, ...(old?.version ? { expected_version: old.version } : {}) } });
      const list = S.recs[mod], at = list.findIndex((r) => r.id === out.record.id);
      if (at > -1) list[at] = out.record; else list.unshift(out.record);
      if (owner()) S.audit.unshift({ data: { action: old?.version ? "update" : "create", target_module: mod, target_id: out.record.id, title: data.title, actor_name: S.id.name || "Owner", ...out.change }, created_at: out.record.updated_at });
      return out.record;
    } catch (e) {
      if (e.code === "edit_conflict") { await loadAll(); draw(); throw new ApiError("Someone else changed this just now. The newest version is loaded, please make your change again.", 409); }
      throw e;
    }
  }
  const patch = (mod, r, change) => save(mod, r.id, { ...r.data, ...change }, r);

  // ---------- small pieces ----------
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${PAGES[n].i}</svg>`;
  const tag = (t, c = "") => `<span class="tag ${c}">${esc(t)}</span>`;
  const head = (t, d, right = "") => `<div class="head"><div><h1>${esc(t)}</h1><p>${esc(d)}</p></div>${right}</div>`;
  const addBtn = (kind, t) => canAdd(kind) ? `<button class="btn main" data-act="add" data-kind="${kind}">${t}</button>` : "";
  const openBtn = (kind, r, t) => `<button class="open" data-act="open" data-kind="${kind}" data-id="${esc(r.id)}">${esc(t || r.data.title || "No name")}</button>`;
  const canAdd = (k) => can(TYPES[k].area, "edit");
  const line = (...x) => x.filter(Boolean).map(esc).join(" · ");
  const deals = () => S.recs.crm.filter((r) => !["won", "lost"].includes(stageOf(r)));
  const running = () => S.recs.delivery.filter((r) => stateOf(r) !== "done");
  const owed = () => S.recs.finance.filter((r) => !isOut(r) && ["sent", "late"].includes(payOf(r)));
  const openTasks = () => S.recs.tasks.filter((r) => !r.data.done);
  // Owners and managers look after everyone's tasks. Other people see their own on Home.
  const homeTasks = () => openTasks().filter((r) => owner() || jobOf(S.id) === JOBS.manager.t || !r.data.owner || mine(r, S.id.name));
  const byDate = (f) => (a, b) => String(a.data[f] || "9").localeCompare(String(b.data[f] || "9"));

  // On Home, work that already stands on a person's own card is left out here.
  function needs(cards) {
    const t = today(), out = [], left = (r) => !cards || !owners(r.data.owner).some((n) => cards.includes(n));
    const push = (kind, list, one, why, many, page, act) => {
      if (list.length > 3) out.push({ title: `${list.length} ${many}`, why: list.slice(0, 3).map((r) => r.data.title).join(", ") + ` and ${list.length - 3} more`, page, act: "See all", n: list.length });
      else list.forEach((r) => out.push({ title: one(r), why: why(r), kind, id: r.id, act, n: 1 }));
    };
    push("customer", S.recs.crm.filter((r) => r.lead), (r) => `${r.data.contact_name || r.data.title} wrote to us`, (r) => line(ago(r.data.written_at), String(r.data.need || "").replace(/\n/g, ", ").slice(0, 110)), "new messages to answer", "customers", "Read");
    push("customer", S.recs.crm.filter(newMail), (r) => `${r.data.contact_name || r.data.title} sent an email`, (r) => line(ago(newMail(r).received_at), newMail(r).subject), "new emails from customers", "customers", "Read");
    push("invoice", S.recs.finance.filter((r) => payOf(r) === "late" && !isOut(r)), (r) => `${r.data.customer || r.data.title} has not paid ${money(r.data.amount, r.data.currency)}`, (r) => line(r.data.title, isDay(r.data.due_date) ? `was due ${low(r.data.due_date)}` : ""), "payments are late", "money", "Open");
    push("invoice", S.recs.finance.filter((r) => isOut(r) && ["late", "sent"].includes(payOf(r)) && isDay(r.data.due_date) && r.data.due_date <= t), (r) => `Pay ${money(r.data.amount, r.data.currency)} for ${r.data.title}`, (r) => `Due ${low(r.data.due_date)}`, "bills to pay", "money", "Open");
    push("project", running().filter((r) => stateOf(r) === "blocked"), (r) => `${r.data.title} is stuck`, (r) => line(r.data.milestone, names(r.data.owner)), "projects are stuck", "projects", "Open");
    push("project", running().filter((r) => stateOf(r) !== "blocked" && isDay(r.data.due_date) && r.data.due_date < t).filter(left), (r) => `${r.data.title} is late`, (r) => `Was due ${low(r.data.due_date)}`, "projects are late", "projects", "Open");
    push("customer", deals().filter((r) => !r.lead && isDay(r.data.next_date) && r.data.next_date <= t).filter(left), (r) => `${r.data.next_action || "Follow up"}: ${r.data.title}`, (r) => line(`Planned for ${low(r.data.next_date)}`, names(r.data.owner)), "customers to follow up", "customers", "Open");
    push("task", homeTasks().filter((r) => isDay(r.data.due_date) && r.data.due_date <= t).filter(left).sort(byDate("due_date")), (r) => r.data.title, (r) => line(`Task due ${low(r.data.due_date)}`, names(r.data.owner)), "tasks are due", "tasks", "Open");
    return out;
  }
  const week = (f) => { const g = S.site?.overview?.growth || []; const s = (a) => a.reduce((n, d) => n + (Number(d[f]) || 0), 0); return [s(g.slice(-7)), s(g.slice(-14, -7))]; };
  const compare = ([now, before]) => now === before ? ["Same as the 7 days before", ""] : now > before ? [`${now - before} more than the 7 days before`, "up"] : [`${before - now} fewer than the 7 days before`, "down"];
  const KIND = { customer: "customers", project: "projects", invoice: "money", task: "tasks", file: "files", note: "files" };
  const badge = (k) => `<span class="ico">${icon(k)}</span>`;
  const face = (n) => n ? `<span class="face" aria-hidden="true">${esc(String(n).split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase())}</span>` : "";
  // Work can belong to more than one person: "Anushka, Rajiv".
  const owners = (v) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean);
  const mine = (r, n) => owners(r.data.owner).includes(n) || (r.data.steps || []).some((s) => !s.done && s.who === n);
  const names = (v) => owners(v).join(" and ");
  const person = (v) => owners(v).length ? `<span class="person">${owners(v).map(face).join("")}${esc(names(v))}</span>` : '<span class="quiet">Nobody yet</span>';

  // ---------- pages ----------
  const VIEW = {
    home() {
      const cards = team(), list = needs(cards), total = list.reduce((n, x) => n + x.n, 0), h = new Date().getHours(), me = S.id.name;
      const late = owed().filter((r) => payOf(r) === "late").length, run = running().length, stuck = running().filter((r) => stateOf(r) === "blocked").length;
      const waiting = S.recs.crm.filter((r) => r.lead).length, visits = compare(week("sessions")), hour = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
      const mineToday = workOf(me).filter((x) => x.now).length;
      const say = [cards.includes(me) && (mineToday ? `You have ${plural(mineToday, "thing")} to do today.` : "You have nothing due today."), waiting && `${plural(waiting, "person", "people")} ${waiting === 1 ? "is" : "are"} waiting for an answer.`].filter(Boolean).join(" ");
      const n = (page, label, value, note, bad) => `<a href="#${page}"><span>${label}</span><strong class="num">${esc(value)}</strong><small${bad ? ' class="bad"' : ""}>${esc(note)}</small></a>`;
      const figs = [
        can("customers") && n("customers", "Open customers", deals().length, waiting ? `${waiting} not answered` : S.site && S.mail ? "All answered" : "Checking messages…", waiting),
        can("projects") && n("projects", "Projects running", run, stuck ? `${stuck} stuck` : run ? "None stuck" : "No projects yet", stuck),
        can("money") && n("money", "Money to come", sumText(owed()), late ? `${plural(late, "payment")} late` : "Nothing late", late),
        can("website") && !S.site?.failed && n("website", "Website visits this week", S.site ? week("sessions")[0] : "…", S.site ? visits[0] : "Loading"),
      ].filter(Boolean);
      return `<section class="hero"><div class="hello"><p>${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p><h1>${hour}${me ? `, ${esc(me.split(" ")[0])}` : ""}</h1>${say ? `<p class="say">${esc(say)}</p>` : ""}</div><div class="nums">${figs.join("")}</div></section>` +
        (S.id.login_id && !S.id.reset_email ? `<section class="sec sec-top"><div><b>Add your email</b><p class="quiet">Then you can choose a new password yourself if you forget it.</p></div><button class="btn" data-act="my-email">Add email</button></section>` : "") +
        teamBox(cards) + `<div class="home${owner() ? "" : " one"}"><section class="sec"><div class="sec-top"><h2>Waiting for an answer or a decision</h2>${total ? `<span class="pill">${total}</span>` : ""}</div>` +
        (list.length ? `<ul class="rows">${(S.allNeeds ? list : list.slice(0, 5)).map((x) => `<li>${badge(x.page || KIND[x.kind])}<div class="grow"><b>${esc(x.title)}</b><span class="quiet">${esc(x.why)}</span></div>${x.page ? `<a class="btn" href="#${x.page}">${x.act}</a>` : `<button class="btn" data-act="open" data-kind="${x.kind}" data-id="${esc(x.id)}">${x.act}</button>`}</li>`).join("")}</ul>` : `<p class="empty">Nothing is waiting. New messages, late payments and stuck projects show up here.</p>`) +
        `${list.length > 5 ? `<button class="link" data-act="all-needs">${S.allNeeds ? "Show less" : `Show ${list.length - 5} more`}</button>` : ""}</section>` +
        (owner() ? `<section class="sec"><div class="sec-top"><h2>Latest changes</h2><a href="#activity">See all</a></div><ul class="rows">${feed().filter((x) => !x.customer && !x.login).slice(0, 5).map((x) => feedRow(x, true)).join("")}</ul></section>` : "") + "</div>";
    },
    customers() {
      const all = S.recs.crm, lost = all.filter((r) => stageOf(r) === "lost");
      const card = (r) => {
        const late = isDay(r.data.next_date) && r.data.next_date < today() && stageOf(r) !== "won";
        const label = r.lead ? tag(`${r.data.source}, not answered`, "amber") : newMail(r) ? tag("New email", "amber") : r.data.next_action && stageOf(r) !== "won" ? tag(line(r.data.next_action, nice(r.data.next_date)), late ? "red" : "gray") : "";
        return `<button class="cardx" data-act="open" data-kind="customer" data-id="${esc(r.id)}"><b>${esc(r.data.title)}</b>${r.data.contact_name && r.data.contact_name !== r.data.title ? `<span class="quiet">${esc(r.data.contact_name)}</span>` : ""}${label}${r.data.owner ? `<span class="foot">${person(r.data.owner)}</span>` : ""}</button>`;
      };
      return head("Customers", "Everyone who may buy from us, from the first message to yes.", addBtn("customer", "Add customer")) +
        (S.site && S.mail ? "" : `<p class="empty">Checking for new messages and emails…</p>`) +
        (S.site?.failed ? `<p class="empty">Website messages could not be loaded: ${esc(S.site.failed)}</p>` : "") +
        (owner() && S.company === "aics" && S.mail && !S.mail.connected ? `<p class="empty">Emails are not shown here yet. ${esc(S.mail.message)}</p>` : "") +
        `<div class="board">${STAGES.slice(0, 5).map(([id, t, d]) => { const l = all.filter((r) => stageOf(r) === id).sort((a, b) => (b.lead ? 1 : 0) - (a.lead ? 1 : 0) || byDate("next_date")(a, b)); return `<section class="col ${id}"><h2>${t} <span>${l.length}</span></h2><p>${d}</p>${l.map(card).join("")}</section>`; }).join("")}</div>` +
        (lost.length ? `<details class="more"><summary>Not now (${lost.length})</summary><section class="sec"><ul class="rows">${lost.map((r) => `<li><div class="grow">${openBtn("customer", r)}<span class="quiet">${esc(r.data.contact_name)}</span></div></li>`).join("")}</ul></section></details>` : "") +
        (S.junk.length ? `<details class="more"><summary>Looks like advertising (${S.junk.length})</summary><section class="sec"><ul class="rows">${S.junk.map((r) => `<li><div class="grow"><b>${esc(r.data.contact_name || r.data.title)}</b><span class="quiet">${line(r.data.email, String(r.data.need || "").slice(0, 160))}</span></div>${can("customers", "edit") ? `<button class="btn" data-act="not-junk" data-id="${esc(r.id)}">Move to New</button>` : ""}</li>`).join("")}</ul></section></details>` : "");
    },
    projects() {
      const row = (r) => {
        const s = STATES.find((x) => x[0] === stateOf(r)), st = r.data.steps || [], d = st.filter((x) => x.done).length, late = isDay(r.data.due_date) && r.data.due_date < today() && stateOf(r) !== "done";
        return `<tr><td>${openBtn("project", r)}<span class="quiet">${line(r.data.customer || "For us", r.data.milestone && `Next: ${r.data.milestone}`)}</span></td><td>${tag(s[1], s[2])}</td><td>${st.length ? `<div class="prog" aria-hidden="true"><i style="width:${Math.round(d / st.length * 100)}%"></i></div><span class="quiet">${d} of ${st.length} steps</span>` : '<span class="quiet">No steps yet</span>'}</td><td>${person(r.data.owner)}</td><td class="r">${isDay(r.data.due_date) ? (late ? tag(`Late, ${low(r.data.due_date)}`, "red") : nice(r.data.due_date)) : '<span class="quiet">No date</span>'}</td></tr>`;
      };
      const table = (l) => `<table class="stack proj"><thead><tr><th>Project</th><th>Status</th><th>Progress</th><th>Person</th><th class="r">Finish by</th></tr></thead><tbody>${l.map(row).join("")}</tbody></table>`;
      const order = { blocked: 0, at_risk: 1, on_track: 2 }, live = running().sort((a, b) => order[stateOf(a)] - order[stateOf(b)] || byDate("due_date")(a, b)), done = S.recs.delivery.filter((r) => stateOf(r) === "done");
      return head("Projects", "Work we are doing for customers, and how far each one is.", addBtn("project", "Add project")) +
        `<section class="sec"><h2>Running now</h2>${live.length ? table(live) : `<p class="empty">No project is running. When a customer says yes, add their project here.</p>`}</section>` +
        (done.length ? `<details class="more"><summary>Finished (${done.length})</summary><section class="sec">${table(done)}</section></details>` : "");
    },
    money() {
      const all = S.recs.finance, inn = all.filter((r) => !isOut(r)), out = all.filter(isOut), month = today().slice(0, 7);
      const table = (l, nobody) => l.length ? `<table class="stack"><thead><tr><th>${nobody ? "For" : "Customer"}</th><th>Status</th><th>Due</th><th class="r">Amount</th></tr></thead><tbody>${l.sort((a, b) => ({ late: 0, sent: 1, draft: 2, paid: 3 })[payOf(a)] - ({ late: 0, sent: 1, draft: 2, paid: 3 })[payOf(b)] || byDate("due_date")(a, b)).map((r) => `<tr><td>${openBtn("invoice", r, r.data.customer || r.data.title)}${r.data.customer ? `<br><span class="quiet">${esc(r.data.title)}</span>` : ""}</td><td>${tag(...(isOut(r) && payOf(r) === "sent" ? ["To pay", ""] : PAY[payOf(r)]))}</td><td>${payOf(r) === "paid" ? `Paid ${low(r.data.paid_date)}` : nice(r.data.due_date)}</td><td class="r num">${money(r.data.amount, r.data.currency)}</td></tr>`).join("")}</tbody></table>` : `<p class="empty">${nobody ? "No bills written down yet." : "No invoices yet."}</p>`;
      const stat = (t, l, n, c = "") => `<div class="fig"><span>${t}</span><strong class="num${sumText(l).length > 9 ? " many" : ""}">${sumText(l)}</strong><small class="${c}">${n}</small></div>`;
      const late = inn.filter((r) => payOf(r) === "late"), got = inn.filter((r) => payOf(r) === "paid" && String(r.data.paid_date || "").startsWith(month)), toPay = out.filter((r) => ["sent", "late"].includes(payOf(r)));
      return head("Money", "What customers owe us and what we have to pay.", addBtn("invoice", "Add invoice or bill")) +
        `<div class="figs">${stat("We should get", owed(), plural(owed().length, "open invoice"))}${stat("Of this, late", late, late.length ? plural(late.length, "invoice") : "Nothing late", late.length ? "bad" : "")}${stat("Received this month", got, plural(got.length, "payment"))}${stat("We must pay", toPay, plural(toPay.length, "open bill"))}</div>` +
        `<section class="sec"><h2>From customers</h2>${table(inn)}</section><section class="sec"><h2>Our bills</h2>${table(out, true)}</section>`;
    },
    tasks() {
      const people = [...new Set(S.recs.tasks.flatMap((r) => owners(r.data.owner)))].sort();
      const l = openTasks().filter((r) => !S.person || mine(r, S.person)).sort(byDate("due_date")), t = today();
      const groups = [["Late", l.filter((r) => isDay(r.data.due_date) && r.data.due_date < t)], ["Today", l.filter((r) => r.data.due_date === t)], ["Later", l.filter((r) => r.data.due_date > t)], ["No date", l.filter((r) => !isDay(r.data.due_date))]];
      const done = S.recs.tasks.filter((r) => r.data.done && (!S.person || owners(r.data.owner).includes(S.person))).sort((a, b) => String(b.data.done_at).localeCompare(String(a.data.done_at)));
      const pick = people.length ? `<label class="sr" for="person">Show tasks of</label><select id="person"><option value="">Everyone</option>${people.map((p) => `<option${p === S.person ? " selected" : ""}>${esc(p)}</option>`).join("")}</select>` : "";
      return head("Tasks", "Who has to do what, and by when.", `<div class="filters">${pick}${addBtn("task", "Add task")}</div>`) +
        `<section class="sec">${l.length ? groups.filter((g) => g[1].length).map(([n, x]) => `<h2>${n}</h2>${taskRows(x)}`).join("") : `<p class="empty">No open tasks${S.person ? ` for ${esc(S.person)}` : ""}.</p>`}</section>` +
        (done.length ? `<details class="more"><summary>Done (${done.length})</summary><section class="sec">${taskRows(done.slice(0, 50))}</section></details>` : "");
    },
    website() {
      const seg = (name, now, opts) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([v, t]) => `<button data-act="${name}" data-v="${v}" aria-pressed="${String(v) === String(now)}">${t}</button>`).join("")}</div>`;
      const top = head("Website", "How many people visit our website, and what they do there.", `<div class="filters">${seg("range", S.range, [[7, "7 days"], [28, "28 days"], [90, "90 days"]])}<label class="sr" for="aud">Whose visits</label><select id="aud">${[["external", "Outside visitors"], ["internal", "Our own visits"], ["bot", "Robots"], ["all", "Everything"]].map(([v, t]) => `<option value="${v}"${v === S.who ? " selected" : ""}>${t}</option>`).join("")}</select></div>`);
      const d = S.view;
      if (!d) { loadSite(); return top + `<p class="skel">Loading visits…</p>`; }
      if (d.failed) return top + `<section class="sec"><p class="empty">${esc(d.failed)}<br><button class="btn" data-act="range" data-v="${S.range}">Try again</button></p></section>`;
      if (S.company !== "aics") return top + `<section class="sec"><p class="empty">No website is connected for ${esc(COMPANIES[S.company])}.</p></section>`;
      const g = d.overview?.growth || [], o = d.overview || {}, a = d.audience_metrics || {};
      const f = (t, v, n) => `<div class="fig"><span>${t}</span><strong class="num">${v || 0}</strong><small>${n}</small></div>`;
      const acts = Object.entries(d.engagement?.events || {}).filter(([k]) => k !== "scroll_depth").reduce((n, x) => n + x[1], 0);
      return top + `<div class="figs">${f("Visitors", o.visitors, "Different people")}${f("Visits", o.sessions, "Times someone came")}${f("Pages opened", o.page_views, "In all visits")}${f("Clicks", acts, "On buttons, phone or email")}${f("Messages", d.leads?.count, "Sent with our form")}</div>` +
        `<section class="sec"><div class="sec-top"><h2>Visits per day</h2><span class="quiet">${d.realtime?.live_visitors ? `${plural(d.realtime.live_visitors, "person", "people")} on the website now` : d.last_event_at ? `Last visit: ${lower(ago(d.last_event_at))}` : ""}</span></div>${chart(g)}</section>` +
        `<div class="two"><section class="sec"><h2>Where they came from</h2>${bars((d.traffic?.providers || []).map((x) => [SOURCES[x.key] || cap(x.key), x.count]), "page")}</section><section class="sec"><h2>Countries</h2>${bars((a.locations || []).map((x) => [country(x.key), x.count]), "visitor")}</section>` +
        `<section class="sec"><h2>Pages they read</h2>${(d.content || []).length ? `<table><thead><tr><th>Page</th><th class="r">Opened</th><th class="r">Reading time</th></tr></thead><tbody>${d.content.slice(0, 10).map((p) => `<tr><td>${esc(pageName(p.path))}</td><td class="r num">${p.page_views}</td><td class="r num">${p.avg_dwell_seconds == null ? "Not known" : p.avg_dwell_seconds < 60 ? `${Math.round(p.avg_dwell_seconds)} s` : `${Math.floor(p.avg_dwell_seconds / 60)} min ${Math.round(p.avg_dwell_seconds % 60)} s`}</td></tr>`).join("")}</tbody></table>` : none}</section>` +
        `<section class="sec"><h2>Phone or computer</h2>${bars((a.devices || []).map((x) => [{ mobile: "Phone", desktop: "Computer", tablet: "Tablet" }[x.key] || "Not known", x.count]), "page")}</section></div>`;
    },
    files() {
      const all = [...S.recs.evidence.map((r) => ({ ...r, mod: "evidence" })), ...S.recs.knowledge.map((r) => ({ ...r, mod: "knowledge" })), ...S.recs.decisions.map((r) => ({ ...r, mod: "decisions" }))].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
      const f = all.filter((r) => r.data.file_key), n = all.filter((r) => !r.data.file_key);
      return head("Files", "Contracts, proposals and notes, so nothing stays only in chat.", `<div class="filters">${addBtn("note", "Write a note")}${addBtn("file", "Add file")}</div>`) +
        `<div class="two"><section class="sec"><h2>Files</h2>${f.length ? `<ul class="rows">${f.map((r) => `<li>${badge("files")}<div class="grow">${openBtn("file", r)}<span class="quiet">${line(r.data.customer, r.data.file_name, nice(iso(new Date(r.created_at))))}</span></div><button class="btn" data-act="download" data-id="${esc(r.id)}">Download</button></li>`).join("")}</ul>` : `<p class="empty">No files yet. PDF, Word, Excel, CSV and pictures up to 5 MB.</p>`}</section>` +
        `<section class="sec"><h2>Notes</h2>${n.length ? `<ul class="rows">${n.map((r) => `<li><div class="grow">${openBtn("note", r)}<span class="quiet">${esc(String(r.data.detail || "").slice(0, 140))}</span></div></li>`).join("")}</ul>` : `<p class="empty">No notes yet. Good for prices, decisions and how we do things.</p>`}</section></div>`;
    },
    activity() {
      const all = feed(), people = [...new Set([...S.users.map((u) => u.name), ...all.filter((x) => !x.ai && !x.customer).map((x) => x.who)])], ais = [...new Set([...S.helpers.map((u) => u.name), ...(S.web?.who || []).filter((x) => x.ai).map((x) => x.who), ...all.filter((x) => x.ai).map((x) => x.who)])];
      const f = S.feedWho || "", l = all.filter((x) => !f || (f === "*ai" ? x.ai : f === "*people" ? !x.ai && !x.customer : f === "*customers" ? x.customer : x.who === f)), shown = l.slice(0, S.feedMax || 60);
      const opt = (v, n) => `<option value="${esc(v)}"${v === f ? " selected" : ""}>${esc(n)}</option>`;
      const groups = {}; for (const x of shown) (groups[iso(new Date(x.at))] ||= []).push(x);
      const cards = [...people.map((n) => [n, false]), ...ais.map((n) => [n, true])].map(([n, ai]) => ({ n, ai, last: all.find((x) => x.who === n && !x.customer) || (S.web?.who || []).filter((x) => x.who === n).map((x) => ({ at: x.last }))[0] })).filter((x) => x.last).sort((a, b) => Date.parse(b.last.at) - Date.parse(a.last.at));
      const team = (x) => S.users.some((u) => u.name === x.n) || Date.now() - Date.parse(x.last.at) < 30 * 864e5 || x.n === f, quiet = cards.filter((x) => !team(x));
      const card = (x) => `<button data-act="feed-who" data-name="${esc(x.n)}" aria-pressed="${x.n === f}">${x.ai ? '<span class="face ai" aria-hidden="true">AI</span>' : face(x.n)}<span><b>${esc(x.n)}</b><small>${x.last.login ? "Logged in" : "Last change"} ${lower(ago(x.last.at))}</small></span></button>`;
      return head("Activity", "Who changed what, and when. People and AI helpers.", `<div class="filters"><label class="sr" for="feedwho">Show changes of</label><select id="feedwho">${opt("", "Everyone")}${opt("*people", "Only people")}${opt("*ai", "Only AI")}${opt("*customers", "Messages from customers")}${[...people, ...ais].map((n) => opt(n, n)).join("")}</select><button class="btn main" data-act="log-work">Write down work</button></div>`) +
        `<div class="whos">${cards.filter(team).map(card).join("")}</div>${quiet.length ? `<details class="old"><summary>No change in the last 30 days (${quiet.length})</summary><div class="whos">${quiet.map(card).join("")}</div></details>` : ""}` +
        (S.web?.problem ? `<p class="empty">${esc(S.web.problem)}</p>` : "") +
        `<section class="sec feed">${shown.length ? Object.entries(groups).map(([d, x]) => `<h2>${nice(d)}</h2><ul class="rows">${publishes(x).map((y) => y.length > 1 ? feedGroup(y) : feedRow(y[0])).join("")}</ul>`).join("") : '<p class="empty">Nothing here yet.</p>'}</section>` +
        (l.length > shown.length || (S.web?.total || 0) > (S.web?.items || []).length ? `<button class="btn" data-act="feed-more">Show older changes</button>` : "");
    },
    settings() {
      const marked = (() => { try { return Boolean(localStorage.getItem(MARK)); } catch { return false; } })();
      return head("Settings", "People, safety copies and this device.") +
        (owner() ? `<section class="sec"><div class="sec-top"><h2>People</h2><button class="btn main" data-act="add-person">Add person</button></div><ul class="rows"><li>${face("Owner")}<div class="grow"><b>Spare key</b><span class="quiet">The old access key. Keep it safe for the day someone is locked out.</span></div></li>${S.users.map((u) => `<li>${face(u.name)}<div class="grow"><b>${esc(u.name)}</b><span class="quiet">${line(u.login_id && `Login ID: ${u.login_id}`, u.email !== u.login_id && u.email, u.companies.map((c) => COMPANIES[c]).join(" and "), u.login_id ? u.must_change ? "Has not signed in yet" : "" : Date.parse(u.expires_at) < Date.now() ? "Key has expired" : `Key works until ${nice(u.expires_at.slice(0, 10))}`)}</span></div>${tag(jobOf(u), u.role === "owner" ? "green" : "")}${u.login_id && u.login_id !== S.id.login_id ? `<button class="btn" data-act="new-password" data-id="${u.id}">New password</button>` : ""}${u.login_id && u.login_id === S.id.login_id ? "" : `<button class="btn danger" data-act="remove-person" data-id="${u.id}">Remove</button>`}</li>`).join("")}</ul></section>` +
          `<section class="sec"><div class="sec-top"><h2>AI helpers</h2><button class="btn" data-act="add-ai">Add AI helper</button></div><p class="quiet">Website changes by any AI show up in Activity on their own, also by one you start using later. For work in other places, give each AI its own key, so its name stands next to what it did.</p>${S.helpers.length ? `<ul class="rows">${S.helpers.map((u) => `<li><span class="face ai" aria-hidden="true">AI</span><div class="grow"><b>${esc(u.name)}</b><span class="quiet">${line(u.companies.map((c) => COMPANIES[c]).join(" and "), Date.parse(u.expires_at) < Date.now() ? "Key has expired" : `Key works until ${nice(u.expires_at.slice(0, 10))}`)}</span></div>${tag(jobOf(u))}<button class="btn danger" data-act="remove-person" data-id="${u.id}">Remove</button></li>`).join("")}</ul>` : ""}</section>` +
          `<section class="sec"><h2>Who sees what</h2><div class="scroll"><table><thead><tr><th>Job</th>${PAGE_AREAS.map((a) => `<th>${PAGES[a].t}</th>`).join("")}</tr></thead><tbody>${Object.values(JOBS).map((j) => `<tr><td><b>${j.t}</b></td>${PAGE_AREAS.map((a) => { const l = j.role ? "edit" : j.a[a]; return `<td>${l === "edit" ? a === "website" ? tag("Sees") : tag("Changes", "green") : l ? tag("Sees") : '<span class="quiet">Hidden</span>'}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div></section>` : "") +
        (S.id.login_id ? `<section class="sec"><div class="sec-top"><div><h2>Your password</h2><p class="quiet">Your login ID is ${esc(S.id.login_id)}.</p></div><button class="btn" data-act="my-password">Change password</button></div><ul class="rows"><li><div class="grow"><b>Email for a new password</b><span class="quiet">${S.id.reset_email ? esc(S.id.reset_email) : "Not added yet. Without it you cannot reset a forgotten password yourself."}</span></div><button class="btn" data-act="my-email">${S.id.reset_email ? "Change" : "Add email"}</button></li></ul></section>` : "") +
        `<section class="sec"><h2>This device</h2><label style="display:flex;gap:12px;align-items:center;min-height:44px"><input type="checkbox" id="mark"${marked ? " checked" : ""}> <span>Do not count my own visits to our website from this device</span></label></section>` +
        (owner() ? `<section class="sec"><h2>Safety copy</h2><p class="quiet">Save everything from ${esc(COMPANIES[S.company])} in one file on your computer. You can put it back later.</p><div class="acts"><button class="btn" data-act="backup">Download a copy</button><button class="btn" data-act="restore">Put a copy back</button></div></section>` : "");
    },
    more() {
      return head("More", "Everything else.") + `<section class="sec"><ul class="rows">${pagesFor().filter((p) => !["home", "customers", "projects", "money"].includes(p)).map((p) => `<li><a class="open grow" href="#${p}">${PAGES[p].t}</a></li>`).join("")}</ul></section><section class="sec"><label for="company2">Company</label><select id="company2">${companyOptions()}</select><p style="margin-top:12px"><button class="link" data-act="logout">Log out</button></p></section>`;
    },
    search() {
      const q = S.q.trim().toLowerCase();
      const hits = [["customer", S.recs.crm, "Customer"], ["project", S.recs.delivery, "Project"], ["invoice", S.recs.finance, "Money"], ["task", S.recs.tasks, "Task"], ["file", S.recs.evidence, "File"], ["note", [...S.recs.knowledge, ...S.recs.decisions], "Note"]].flatMap(([k, l, t]) => l.filter((r) => JSON.stringify(Object.values(r.data)).toLowerCase().includes(q)).map((r) => ({ k, r, t })));
      return head(`Search: ${S.q.trim()}`, hits.length ? plural(hits.length, "result") : "Nothing found. Try one word, such as a name.") + (hits.length ? `<section class="sec"><ul class="rows">${hits.slice(0, 60).map((h) => `<li><div class="grow">${openBtn(h.k, h.r)}<span class="quiet">${line(h.r.data.customer, h.r.data.contact_name, h.r.data.owner)}</span></div>${tag(h.t, "gray")}</li>`).join("")}</ul></section>` : "");
    },
  };
  const none = `<p class="empty">Nothing in this time.</p>`;
  const cap = (s) => String(s || "").replace(/^./, (c) => c.toUpperCase());
  const SOURCES = { direct: "Typed our address or unknown", google: "Google", bing: "Bing", linkedin: "LinkedIn", facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", twitter: "X (Twitter)", chatgpt: "ChatGPT", gemini: "Gemini", perplexity: "Perplexity", claude: "Claude", referral: "Another website" };
  const country = (k) => { if (!/^[A-Z]{2}$/.test(k)) return "Not known"; try { return new Intl.DisplayNames(["en"], { type: "region" }).of(k); } catch { return k; } };
  const pageName = (p) => p === "/" ? "Home page" : cap(String(p).replace(/^\/|\/$|\.html$/g, "").split("/").pop().replace(/-/g, " "));
  const bars = (l, unit) => { const m = new Map(); l.forEach(([k, v]) => m.set(k, (m.get(k) || 0) + v)); const x = [...m].sort((a, b) => b[1] - a[1]).slice(0, 8), top = x[0]?.[1] || 1; return x.length ? `<ul class="bars">${x.map(([k, v]) => `<li><div class="lab"><span>${esc(k)}</span><span class="num">${plural(v, unit)}</span></div><div class="bar" style="width:${v / top * 100}%"></div></li>`).join("")}</ul>` : none; };
  const dayName = (d) => new Date(d + "T12:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  function chart(g, plain) {
    if (!g.length) return none;
    const top = Math.max(4, ...g.map((d) => d.sessions || 0)), max = Math.ceil(top / 4) * 4, w = 1000 / g.length, gap = Math.min(10, w * .3);
    const lines = [0, 1, 2, 3, 4].map((i) => `<span style="bottom:${i * 25}%">${max / 4 * i}</span>`).join("");
    return `<div class="chart"><div class="scale" aria-hidden="true">${lines}</div><svg viewBox="0 0 1000 200" preserveAspectRatio="none" role="group" aria-label="Visits per day, highest ${top}">${g.map((d, i) => { const h = (d.sessions || 0) / max * 200; return `<g data-tip="${dayName(d.day)}: ${plural(d.sessions || 0, "visit")}" data-x="${(i + .5) * w / 10}"><rect class="hit" x="${i * w}" y="0" width="${w}" height="200"/><rect class="b" x="${i * w + gap / 2}" y="${200 - h}" width="${w - gap}" height="${h}"/></g>`; }).join("")}</svg></div><div class="axis"><span>${dayName(g[0].day)}</span>${g.length > 13 ? `<span>${dayName(g[Math.floor(g.length / 2)].day)}</span>` : ""}<span>${dayName(g[g.length - 1].day)}</span></div>` + (plain ? "" : `<details><summary>Show as a table</summary><div class="scroll"><table><thead><tr><th>Day</th><th class="r">Visits</th><th class="r">Pages opened</th><th class="r">Messages</th></tr></thead><tbody>${[...g].reverse().map((d) => `<tr><td>${dayName(d.day)}</td><td class="r num">${d.sessions || 0}</td><td class="r num">${d.page_views || 0}</td><td class="r num">${d.contacts || 0}</td></tr>`).join("")}</tbody></table></div></details>`);
  }
  const taskRows = (l) => l.length ? `<ul class="rows">${l.map((r) => { const late = !r.data.done && isDay(r.data.due_date) && r.data.due_date < today(); return `<li><input type="checkbox" data-act="tick" data-id="${esc(r.id)}" aria-label="Done: ${esc(r.data.title)}"${r.data.done ? " checked" : ""}${can("tasks", "edit") ? "" : " disabled"}><div class="grow">${openBtn("task", r)}${r.data.customer ? `<span class="quiet">${esc(r.data.customer)}</span>` : ""}</div>${r.data.owner ? person(r.data.owner) : ""}<span class="right">${r.data.done ? r.data.done_by ? `Done by ${esc(r.data.done_by)}` : "Done" : late ? tag(`Late, ${low(r.data.due_date)}`, "red") : nice(r.data.due_date)}</span></li>`; }).join("")}</ul>` : "";
  const WORD = { crm: "customer", delivery: "project", finance: "invoice or bill", tasks: "task", evidence: "file", knowledge: "note", decisions: "note", history: "work day" };
  const didText = (a, t) => {
    const w = WORD[a.target_module] || "entry", it = `the ${w}${t ? ` ${esc(t)}` : ""}`;
    if (a.action === "login") return "logged in";
    if (a.action === "password") return "chose a new password";
    if (a.action === "email") return "confirmed their email for a new password";
    if (a.action === "restore") return "put a safety copy back";
    if (a.action === "log") return a.link ? `<a href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">${esc(a.what)}</a>` : esc(a.what);
    const say = { finished: `finished ${it}`, reopened: `opened ${it} again`, paid: `marked ${it} as paid`, stage: `moved ${it} to ${esc(stageName(a.detail))}`, state: `marked ${it} as ${esc((STATES.find((s) => s[0] === a.detail)?.[1] || "changed").toLowerCase())}`, step: `finished the step “${esc(a.detail)}” in ${esc(t || "a project")}`, "step-new": `added the step “${esc(a.detail)}” to ${esc(t || "a project")}`, "step-gone": `removed the step “${esc(a.detail)}” from ${esc(t || "a project")}`, "step-who": `gave the step “${esc(a.detail)}, in ${esc(t || "a project")}`, "step-open": `opened the step “${esc(a.detail)}” in ${esc(t || "a project")} again`, note: `wrote a note on ${it}`, given: `gave ${it} to ${esc(a.detail)}` }[a.did];
    return say || `${{ create: "added", update: "changed", delete: "deleted" }[a.action] || "changed"} ${it}`;
  };
  // Who gets a card on Home: owners see everyone, other people see their own.
  const team = () => [...new Set([S.users.some((u) => u.name === S.id.name) && S.id.name, ...(owner() ? [...S.users.map((u) => u.name), ...[...running(), ...openTasks()].flatMap((r) => owners(r.data.owner))] : [S.id.name])])].filter((n) => n && (n !== "Owner" || !S.users.length));
  // Tasks, projects and customer follow-ups of one person. "now" means due today or late.
  const workOf = (n) => [
    ...openTasks().map((r) => ({ k: "task", r, d: r.data.due_date })),
    ...running().map((r) => ({ k: "project", r, d: r.data.due_date })),
    ...deals().filter((r) => !r.lead && isDay(r.data.next_date)).map((r) => ({ k: "customer", r, d: r.data.next_date })),
  ].filter((x) => mine(x.r, n)).map((x) => ({ ...x, now: isDay(x.d) && x.d <= today() })).sort((x, y) => String(x.d || "9").localeCompare(String(y.d || "9")));
  const teamBox = (list) => {
    if (!list.length) return "";
    const fresh = (v) => v && iso(new Date(v)) >= plus(-6);
    return `<div class="team">${list.map((n, i) => {
      const work = workOf(n), now = work.filter((x) => x.now), next = work.filter((x) => !x.now), you = n === S.id.name;
      const did = S.recs.tasks.filter((r) => r.data.done && r.data.done_by === n && fresh(r.data.done_at)).length + [...S.recs.delivery, ...S.recs.tasks].flatMap((r) => r.data.steps || []).filter((s) => s.done && s.by === n && fresh(s.at)).length;
      const row = ({ k, r, d }) => {
        const st = r.data.steps || [], part = st.filter((s) => !s.done && s.who === n).map((s) => s.t), both = owners(r.data.owner).filter((o) => o !== n), stop = k === "project" && stateOf(r) === "blocked";
        const why = k === "customer" ? line("Customer", r.data.title) : line(both.length ? `With ${both.join(" and ")}` : k === "project" ? "Project" : r.data.customer || "Task", part.length && `${you ? "Your" : "Their"} part: ${part.join(", ")}`);
        return `<li>${k === "task" ? `<span class="ico"><input type="checkbox" data-act="tick" data-id="${esc(r.id)}" aria-label="Done: ${esc(r.data.title)}"${can("tasks", "edit") ? "" : " disabled"}></span>` : badge(KIND[k])}<div class="grow">${openBtn(k, r, k === "customer" ? r.data.next_action || "Follow up" : "")}<span class="quiet">${why}</span>${k === "project" && st.length ? `<span class="prog" role="img" aria-label="${st.filter((s) => s.done).length} of ${st.length} steps done"><i style="width:${Math.round(st.filter((s) => s.done).length / st.length * 100)}%"></i></span>` : ""}</div><span class="right">${stop ? tag("Stuck", "red") : isDay(d) && d < today() ? tag("Late", "red") : nice(d)}</span></li>`;
      };
      const part = (t, l) => l.length ? `<h4>${t}</h4><ul class="rows">${l.map(row).join("")}</ul>` : "";
      return `<section class="sec mate p${i % 2}"><div class="sec-top">${face(n)}<div class="grow"><h2>${esc(n)}${you ? ' <span class="quiet">You</span>' : ""}</h2><span class="quiet">${did ? `${did} finished in the last 7 days` : "Nothing finished in the last 7 days"}</span></div><button class="btn" data-act="who" data-name="${esc(n)}">All work</button></div>` +
        (part("Today", now) || '<h4>Today</h4><p class="free">Nothing due today.</p>') + part("Next", next.slice(0, 3)) + (next.length > 3 ? `<button class="link" data-act="who" data-name="${esc(n)}">${next.length - 3} more</button>` : "") + "</section>";
    }).join("")}</div>`;
  };
  // Everything that happened, newest first: the dashboard, the website, and messages from customers.
  const feed = () => [
    ...S.audit.map((r) => ({ who: r.data.actor_name && r.data.actor_name !== "Owner" ? r.data.actor_name : "Spare key", ai: Boolean(r.data.ai), at: r.created_at, login: r.data.action === "login", html: didText(r.data, r.data.title || find(r.data.target_module, r.data.target_id)?.data.title), where: r.data.action === "log" ? r.data.where || "Other work" : "Dashboard" })),
    ...(S.web?.items || []).map((x) => ({ who: x.who, ai: x.ai, at: x.at, link: x.link, html: x.link ? `<a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">${esc(x.what)}</a>` : esc(x.what), where: x.where || (x.repo ? `Code: ${x.repo}` : "Website") })),
    ...(S.site?.leads?.items || []).filter((l) => !l.junk).map((l) => ({ who: l.name || l.company || "Someone", customer: true, at: l.submitted_at, html: `wrote to us with the form “${esc(FORMS[l.source] || "Website")}”`, where: "Website form" })),
    ...(S.mail?.items || []).filter((m) => !m.junk).map((m) => ({ who: m.name || m.email, customer: true, at: m.received_at, html: `sent an email: ${esc(m.subject || "No subject")}`, where: "Email" })),
  ].filter((x) => Date.parse(x.at)).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  // The first load brings the newest 200 website changes. The rest is only fetched when someone looks further back.
  const allWeb = async () => { if (S.web && (S.web.total || 0) > S.web.items.length) S.web = await api("internal-activity", { params: { company: S.company, all: 1 } }); };
  const clock = (v) => new Date(v).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const feedRow = (x, day) => `<li>${x.ai ? '<span class="face ai" aria-hidden="true">AI</span>' : face(x.who)}<div class="grow"><b>${esc(x.who)}</b> ${x.html}<span class="quiet">${line(day ? `${nice(iso(new Date(x.at)))}, ${clock(x.at)}` : "", x.where)}</span></div>${day ? "" : `<time class="right" datetime="${esc(x.at)}">${clock(x.at)}</time>`}</li>`;
  // Changes that went live together stand together, under one name and one time.
  const publishes = (l) => l.reduce((out, x) => { const g = out[out.length - 1]; if (x.link && g && g[0].link === x.link && g[0].who === x.who) g.push(x); else out.push([x]); return out; }, []);
  const feedGroup = (g) => `<li class="many">${g[0].ai ? '<span class="face ai" aria-hidden="true">AI</span>' : face(g[0].who)}<div class="grow"><b>${esc(g[0].who)}</b> <span class="quiet">${line(g[0].where, plural(g.length, "change"))}</span><ul>${g.map((x) => `<li>${x.html}</li>`).join("")}</ul></div><time class="right" datetime="${esc(g[0].at)}">${clock(g[0].at)}</time></li>`;
  const history = (n, who) => S.audit.length ? `<ul class="rows">${S.audit.filter((r) => !who || r.data.actor_name === who).slice(0, n).map((r) => { const a = r.data; const t = a.title || find(a.target_module, a.target_id)?.data.title; return `<li>${face(a.actor_name || "Owner")}<div class="grow"><b>${esc(a.actor_name || "Owner")}</b> ${didText(a, t)}<span class="quiet">${ago(r.created_at)}</span></div></li>`; }).join("")}</ul>` : `<p class="empty">Every change will be listed here with the name of the person.</p>`;

  async function loadSite() {
    const ask = `${S.company}|${S.range}|${S.who}`; S.ask = ask;
    let d; try { d = await api("metrics", { params: { days: S.range, audience: S.who, company: S.company } }); } catch (e) { d = { failed: e.message }; }
    if (S.ask !== ask) return;
    S.view = d; if (route()[0] === "website") draw();
  }

  // ---------- forms ----------
  const people = () => [...new Set([S.id?.name, ...S.users.map((u) => u.name), ...["crm", "delivery", "tasks"].flatMap((m) => S.recs[m].flatMap((r) => owners(r.data.owner)))].filter((n) => n && (n !== "Owner" || !S.users.length)))];
  const customerField = { n: "customer", t: "Customer", list: () => S.recs.crm.map((r) => r.data.title), hint: "Leave empty if it is for us" };
  const TYPES = {
    customer: { mod: "crm", area: "customers", t: "customer", f: [{ n: "title", t: "Company or person", req: 1 }, [{ n: "contact_name", t: "Contact person" }, { n: "phone", t: "Phone", type: "tel" }], { n: "email", t: "Email", type: "email" }, { n: "stage", t: "Where are we?", opts: STAGES.map((s) => [s[0], s[1]]), get: stageOf }, [{ n: "next_action", t: "Next step", hint: "Such as: call, send offer" }, { n: "next_date", t: "When", type: "date" }], [{ n: "owner", t: "Who takes care", people: 1 }, { n: "source", t: "How they found us" }], { n: "need", t: "What they need", area: 1 }] },
    project: { mod: "delivery", area: "projects", t: "project", f: [{ n: "title", t: "Project", req: 1 }, customerField, { n: "state", t: "How is it going?", opts: STATES.map((s) => [s[0], s[1]]), get: stateOf }, { n: "milestone", t: "What comes next" }, [{ n: "owner", t: "Who does it", people: 1 }, { n: "due_date", t: "Finish by", type: "date" }]] },
    invoice: { mod: "finance", area: "money", t: "invoice or bill", f: [{ n: "direction", t: "Which way?", opts: [["in", "A customer pays us"], ["out", "We pay someone"]] }, { n: "title", t: "What is it for?", req: 1 }, { ...customerField, hint: "Leave empty for our own bills" }, [{ n: "amount", t: "Amount", type: "number", req: 1 }, { n: "currency", t: "Currency", opts: CURRENCIES.map((c) => [c, c]) }], [{ n: "status", t: "Status", opts: [["draft", "Not sent yet"], ["sent", "Sent, waiting for payment"], ["paid", "Paid"]], get: (r) => ({ late: "sent" })[payOf(r)] || payOf(r) }, { n: "due_date", t: "Due", type: "date" }]] },
    task: { mod: "tasks", area: "tasks", t: "task", f: [{ n: "title", t: "What has to be done?", req: 1 }, [{ n: "owner", t: "Who does it", people: 1 }, { n: "due_date", t: "By when", type: "date" }], { ...customerField, hint: "Leave empty if it is not for a customer" }, { n: "detail", t: "Details", area: 1 }] },
    file: { mod: "evidence", area: "files", t: "file", f: [{ n: "title", t: "Name", req: 1 }, customerField, { n: "detail", t: "What is it?", area: 1 }] },
    note: { mod: "knowledge", area: "files", t: "note", f: [{ n: "title", t: "Title", req: 1 }, { n: "detail", t: "Note", area: 1, req: 1 }] },
  };
  const dlg = $("#dlg");
  const toastEl = $("#toast");
  const show = (html, small) => { document.body.append(toastEl); dlg.className = small ? "small" : ""; dlg.innerHTML = `<div class="d-in">${html}</div>`; if (!dlg.open) dlg.showModal(); dlg.append(toastEl); dlg.scrollTop = 0; };
  const close = () => { if (dlg.open) dlg.close(); };
  const dHead = (t, extra = "") => `<div class="d-head"><div><h2>${esc(t)}</h2>${extra}</div><button class="btn" data-act="close" type="button">Close</button></div>`;
  let ids = 0;
  function field(f, r, preset) {
    if (f.people && people().length) {
      const on = owners(r ? r.data[f.n] : preset?.[f.n]);
      return `<fieldset class="who"><legend>${f.t}</legend><div>${people().map((p) => `<label><input type="checkbox" name="${f.n}" value="${esc(p)}"${on.includes(p) ? " checked" : ""}>${esc(p)}</label>`).join("")}</div><small>Tick both if you do it together.</small></fieldset>`;
    }
    if (Array.isArray(f)) return `<div class="pair">${f.map((x) => field(x, r, preset)).join("")}</div>`;
    const v = r ? (f.get ? f.get(r) : r.data[f.n]) ?? "" : preset?.[f.n] ?? "", id = `f${++ids}`, req = f.req ? " required" : "";
    const box = f.opts ? `<select id="${id}" name="${f.n}">${f.opts.map(([k, t]) => `<option value="${k}"${String(v) === k ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`
      : f.area ? `<textarea id="${id}" name="${f.n}" maxlength="4000"${req}>${esc(v)}</textarea>`
      : `<input id="${id}" name="${f.n}" type="${f.type || "text"}" value="${esc(v)}" maxlength="200"${f.type === "number" ? ' min="0" step="0.01" inputmode="decimal"' : ""}${req}${f.list ? ` list="${id}l" autocomplete="off"` : ""}>${f.list ? `<datalist id="${id}l">${[...new Set(f.list())].map((x) => `<option value="${esc(x)}">`).join("")}</datalist>` : ""}`;
    return `<label class="f" for="${id}">${esc(f.t)}${box}${f.hint ? `<small>${esc(f.hint)}</small>` : ""}</label>`;
  }
  function form(kind, r, preset, back) {
    const T = TYPES[kind], mod = r && kind === "note" && find("decisions", r.id) ? "decisions" : T.mod;
    show(dHead(r ? `Change ${T.t}` : `Add ${T.t}`) + `<form class="form" id="edit" novalidate>${kind === "file" && !r ? `<label class="f" for="file">File<input id="file" name="file" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.docx,.xlsx" required><small>PDF, Word, Excel, CSV or picture, up to 5 MB</small></label>` : ""}${T.f.map((f) => field(f, r, preset)).join("")}<p class="msg" role="alert"></p><div class="acts"><button class="btn main" type="submit">Save</button>${r && !r.lead && owner() ? `<button class="btn danger" type="button" data-act="delete" data-mod="${mod}" data-kind="${kind}" data-id="${esc(r.id)}">Delete</button>` : ""}</div></form>`);
    $("#edit").onsubmit = async (e) => {
      e.preventDefault();
      const el = e.currentTarget, bad = [...el.elements].find((x) => x.willValidate && !x.checkValidity()), msg = $(".msg", el), btn = $("[type=submit]", el);
      if (bad) { msg.textContent = `${el.querySelector(`label[for="${bad.id}"]`)?.firstChild.textContent.trim() || "This field"}: ${bad.validity.valueMissing ? "please fill this in." : "please check this."}`; bad.focus(); return; }
      const fd = new FormData(el), data = { ...(r?.data || preset?.extra || {}) };
      T.f.flat().forEach((f) => { const v = f.people ? fd.getAll(f.n).map((x) => String(x).trim()).filter(Boolean).join(", ") : String(fd.get(f.n) || "").trim(); if (v) data[f.n] = f.type === "number" ? Number(v) : v; else delete data[f.n]; });
      if (kind === "task") data.kind = "task";
      if (kind === "project") delete data.risk;
      if (kind === "invoice") { if (data.status === "paid") data.paid_date ||= today(); else delete data.paid_date; }
      if ("customer" in data) { const c = S.recs.crm.find((x) => x.data.title.toLowerCase() === data.customer.toLowerCase()); if (c) { data.customer_id = c.id; data.customer = c.data.title; } else delete data.customer_id; } else delete data.customer_id;
      btn.disabled = true; msg.textContent = "";
      let up;
      try {
        const file = fd.get("file");
        if (kind === "file" && !r) { up = (await api("internal-evidence", { method: "POST", raw: file, type: file.type || "application/octet-stream", params: { company: S.company, name: file.name } })).file; Object.assign(data, { file_key: up.key, file_name: up.name, file_size: up.size, content_type: up.content_type }); }
        const out = await save(mod, r?.id, data, r);
        if (kind === "customer" && r && r.data.title !== data.title) toast("Saved. Older projects and invoices keep the old name."); else toast("Saved");
        draw();
        if (kind === "customer" || kind === "project" || (kind === "task" && r)) open(kind, out.id); else if (back) open(...back); else close();
      } catch (err) {
        if (up && owner()) api("internal-evidence", { method: "DELETE", params: { company: S.company, key: up.key } }).catch(() => {});
        if (err.status === 409) { close(); toast(err.message, true); return; }
        msg.textContent = err.message; btn.disabled = false;
      }
    };
    if (!r) $("#edit input:not([type=file]), #edit select, #edit textarea")?.focus();
  }

  // ---------- one customer, one project ----------
  const notes = (kind, r) => `<div class="d-part"><h3>Notes</h3>${can(TYPES[kind].area, "edit") ? `<form class="inline" data-note="${kind}" data-id="${esc(r.id)}"><label class="sr" for="nt">New note</label><input id="nt" name="t" placeholder="What happened?" maxlength="600" required><button class="btn">Add</button></form>` : ""}<ul class="notes">${[...(r.data.log || [])].reverse().map((n) => `<li>${esc(n.t)}<small>${line(n.by, ago(n.at))}</small></li>`).join("")}</ul></div>`;
  const linked = (r, kind) => S.recs[TYPES[kind].mod].filter((x) => x.data.customer_id === r.id || (!x.data.customer_id && x.data.customer && x.data.customer === r.data.title));
  function open(kind, id) {
    const r = kind === "note" ? find("knowledge", id) || find("decisions", id) : find(TYPES[kind].mod, id);
    if (!r) { toast("This entry is no longer there.", true); return; }
    const edit = can(TYPES[kind].area, "edit"), d = r.data;
    const fact = (t, v) => v ? `<dt>${t}</dt><dd>${v}</dd>` : "";
    if (kind === "customer") {
      const part = (k, t, row) => { const a = TYPES[k].area; if (!can(a)) return ""; const l = linked(r, k); return `<div class="d-part"><h3>${t}${can(a, "edit") && !r.lead ? `<button class="link" data-act="add" data-kind="${k}" data-for="${esc(r.id)}">Add</button>` : ""}</h3>${l.length ? `<ul class="rows">${l.map((x) => `<li><div class="grow">${openBtn(k, x)}</div><span class="right">${row(x)}</span></li>`).join("")}</ul>` : `<p class="quiet">None yet</p>`}</div>`; };
      show(dHead(d.title, d.contact_name && d.contact_name !== d.title ? `<p class="quiet">${esc(d.contact_name)}</p>` : "") +
        `<label class="sr" for="st">Where are we?</label>${edit ? `<select id="st" data-stage="${esc(r.id)}">${STAGES.map((s) => `<option value="${s[0]}"${s[0] === stageOf(r) ? " selected" : ""}>${s[1]}</option>`).join("")}</select>` : tag(stageName(stageOf(r)))}` +
        `<div class="d-part" style="border:0"><dl class="facts">${fact("Next step", d.next_action && line(d.next_action, nice(d.next_date)))}${fact("Email", d.email && `<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>`)}${fact("Phone", d.phone && `<a href="tel:${esc(String(d.phone).replace(/[^+\d]/g, ""))}">${esc(d.phone)}</a>`)}${fact("Needs", d.need && esc(d.need).replace(/\n/g, "<br>"))}${fact("Found us", esc(d.source))}${fact("Taken care by", person(d.owner))}${fact("Wrote", d.written_at && ago(d.written_at))}</dl>${edit ? `<div class="acts">${r.lead ? `<button class="btn main" data-act="answered" data-id="${esc(r.id)}">I have answered</button><button class="btn" data-act="not-customer" data-id="${esc(r.id)}">Not a customer</button>` : newMail(r) ? `<button class="btn main" data-act="mail-seen" data-id="${esc(r.id)}">I have answered</button>` : ""}<button class="btn" data-act="edit" data-kind="customer" data-id="${esc(r.id)}">Change details</button></div>` : ""}</div>` +
        (mailsOf(r).length ? `<div class="d-part"><h3>Emails from them</h3><ul class="notes">${mailsOf(r).slice(0, 20).map((m) => `<li><b>${esc(m.subject || "No subject")}</b>\n${esc(m.preview)}<small>${ago(m.received_at)}${m.link ? ` · <a href="${esc(m.link)}" target="_blank" rel="noopener noreferrer">Open in Outlook</a>` : ""}</small></li>`).join("")}</ul></div>` : "") +
        notes("customer", r) + part("project", "Projects", (x) => tag(...STATES.find((s) => s[0] === stateOf(x)).slice(1))) + part("invoice", "Money", (x) => `${money(x.data.amount, x.data.currency)} ${tag(...PAY[payOf(x)])}`) + part("task", "Tasks", (x) => x.data.done ? "Done" : nice(x.data.due_date)) + part("file", "Files", (x) => nice(iso(new Date(x.created_at)))));
    } else if (kind === "project" || kind === "task") {
      const s = kind === "task" ? ["", d.done ? "Done" : "Open", d.done ? "green" : ""] : STATES.find((x) => x[0] === stateOf(r)), st = d.steps || [];
      show(dHead(d.title, `<p class="quiet">${esc(d.customer || "For us")}</p>`) + tag(s[1], s[2]) +
        `<div class="d-part" style="border:0"><dl class="facts">${fact("Comes next", esc(d.milestone))}${fact("Finish by", nice(d.due_date))}${fact("Who does it", person(d.owner))}${fact("Details", d.detail && esc(d.detail).replace(/\n/g, "<br>"))}${fact("Done by", kind === "task" && d.done && person(d.done_by))}</dl>${edit ? `<div class="acts"><button class="btn" data-act="edit" data-kind="${kind}" data-id="${esc(r.id)}">Change details</button></div>` : ""}</div>` +
        `<div class="d-part"><h3>Steps${st.length ? `<span class="quiet">${st.filter((x) => x.done).length} of ${st.length} done</span>` : ""}</h3><ul class="steps">${st.map((x, i) => `<li><label class="${x.done ? "done" : ""}"><input type="checkbox" data-step="${i}" data-k="${kind}" data-id="${esc(r.id)}"${x.done ? " checked" : ""}${edit ? "" : " disabled"}><span>${esc(x.t)}</span></label>${x.done && x.by ? `<span class="quiet by">Done by ${esc(x.by)}</span>` : edit && !x.done ? `<select class="by" data-who="${i}" data-k="${kind}" data-id="${esc(r.id)}" aria-label="Who does the step ${esc(x.t)}">${whoOpts(x.who)}</select>` : x.who ? `<span class="quiet by">${esc(x.who)}</span>` : ""}${edit ? `<button class="link" data-act="step-del" data-k="${kind}" data-i="${i}" data-id="${esc(r.id)}" aria-label="Remove step ${esc(x.t)}">Remove</button>` : ""}</li>`).join("")}</ul>${edit ? `<form class="inline" data-steps="${esc(r.id)}" data-k="${kind}"><label class="sr" for="sp">New step</label><input id="sp" name="t" placeholder="Add a step" maxlength="160" required><select name="who" aria-label="Who does this step">${whoOpts("")}</select><button class="btn">Add</button></form>` : ""}</div>` + notes(kind, r));
    } else if (edit) form(kind, r);
    else show(dHead(d.title) + `<dl class="facts">${TYPES[kind].f.flat().map((f) => fact(f.t, esc(f.opts ? f.opts.find((o) => o[0] === (f.get ? f.get(r) : d[f.n]))?.[1] : f.type === "date" ? nice(d[f.n]) : d[f.n]).replace(/\n/g, "<br>"))).join("")}</dl>`);
  }
  const whoOpts = (v) => `<option value="">Anyone</option>${[...new Set([...people(), v].filter(Boolean))].map((p) => `<option${p === v ? " selected" : ""}>${esc(p)}</option>`).join("")}`;
  // Everything one person is doing and has done.
  function openPerson(n) {
    const all = [...S.recs.delivery.map((r) => ({ k: "project", r, over: stateOf(r) === "done" })), ...S.recs.tasks.map((r) => ({ k: "task", r, over: Boolean(r.data.done) }))];
    const now = all.filter((x) => !x.over && mine(x.r, n)).sort((a, b) => byDate("due_date")(a.r, b.r));
    const steps = all.flatMap((x) => (x.r.data.steps || []).filter((s) => s.done && s.by === n).map((s) => ({ ...x, s })));
    const done = all.filter((x) => x.over && (x.r.data.done_by ? x.r.data.done_by === n : owners(x.r.data.owner).includes(n)));
    const own = (x) => (x.r.data.steps || []).filter((s) => !s.done && s.who === n).map((s) => s.t);
    const also = (x) => owners(x.r.data.owner).filter((o) => o !== n).join(" and ");
    const card = deals().filter((r) => owners(r.data.owner).includes(n));
    const list = (l, f) => `<ul class="rows">${l.map(f).join("")}</ul>`;
    show(dHead(n) + `<div class="d-part" style="border:0"><h3>Doing now</h3>${now.length ? list(now, (x) => `<li><div class="grow">${openBtn(x.k, x.r)}<span class="quiet">${line(x.k === "task" ? "Task" : "Project", also(x) && `Together with ${also(x)}`, x.r.data.due_date && `By ${low(x.r.data.due_date)}`)}</span>${own(x).length ? `<span>${n === S.id.name ? "Your" : "Their"} part: ${esc(own(x).join(", "))}</span>` : ""}</div></li>`) : '<p class="quiet">No open work.</p>'}</div>` +
      (card.length ? `<div class="d-part"><h3>Customers</h3>${list(card, (r) => `<li><div class="grow">${openBtn("customer", r)}<span class="quiet">${line(stageName(stageOf(r)), r.data.next_action)}</span></div></li>`)}</div>` : "") +
      `<div class="d-part"><h3>Finished</h3>${done.length || steps.length ? list([...done, ...steps].slice(0, 30), (x) => `<li><div class="grow">${openBtn(x.k, x.r, x.s?.t)}<span class="quiet">${x.s ? `Step in ${esc(x.r.data.title)}` : x.k === "task" ? "Task" : "Project"}</span></div></li>`) : '<p class="quiet">Nothing finished yet.</p>'}</div>` +
      (owner() ? `<div class="d-part"><h3>What they changed</h3>${history(20, n)}</div>` : ""));
  }
  const confirmBox = (title, text, yes, run) => {
    show(`<h2>${esc(title)}</h2><p style="margin:10px 0 4px">${esc(text)}</p><p class="msg" role="alert"></p><div class="acts"><button class="btn" data-act="close">Keep it</button><button class="btn danger" id="yes">${esc(yes)}</button></div>`, true);
    $("#yes").onclick = async (e) => { e.target.disabled = true; try { await run(); close(); draw(); } catch (err) { $(".msg", dlg).textContent = err.message; e.target.disabled = false; } };
  };
  const firstPw = (title, id, pw) => show(dHead(title) + `<dl class="facts"><dt>Login ID</dt><dd>${esc(id)}</dd></dl><p>First password. You see it only once, so copy it now and give it to them safely. When they sign in, they choose their own password.</p><code class="code" id="newkey">${esc(pw)}</code><button class="btn main" data-act="copy">Copy password</button>`);
  function passwordForm() {
    show(dHead("Change password") + `<form class="form" id="edit" novalidate><input type="text" autocomplete="username" value="${esc(S.id.login_id)}" hidden><label class="f" for="p0">Password now<input id="p0" type="password" autocomplete="current-password" required></label><label class="f" for="p1">New password<input id="p1" type="password" autocomplete="new-password" required><small>At least 10 letters or numbers</small></label><label class="f" for="p2">New password again<input id="p2" type="password" autocomplete="new-password" required></label><p class="msg" role="alert"></p><div class="acts"><button class="btn main">Change password</button></div></form>`);
    $("#edit").onsubmit = async (e) => {
      e.preventDefault(); const el = e.currentTarget, msg = $(".msg", el), btn = $(".btn.main", el);
      if ($("#p1").value !== $("#p2").value) { msg.textContent = "The two new passwords are not the same."; return; }
      btn.disabled = true;
      try { const out = await api("internal-login", { method: "POST", body: { login_id: S.id.login_id, password: $("#p0").value, new_password: $("#p1").value } }); store.set(KEY, out.token); close(); toast("Password changed"); }
      catch (err) { msg.textContent = err.code === "wrong_login" ? "Your password now is not right." : err.message; btn.disabled = false; }
    };
  }
  function emailForm() {
    show(dHead("Email for a new password") + `<form class="form" id="edit" novalidate><p>If you forget your password, we send a link to this address. Use an email that only you can open.</p><input type="text" autocomplete="username" value="${esc(S.id.login_id)}" hidden><label class="f" for="re">Your email<input id="re" type="email" autocomplete="email" value="${esc(S.id.reset_email)}" required></label><label class="f" for="rp">Your password now<input id="rp" type="password" autocomplete="current-password" required><small>So we know it is you</small></label><p class="msg" role="alert"></p><div class="acts"><button class="btn main">Send me a link to confirm</button></div></form>`);
    $("#edit").onsubmit = async (e) => {
      e.preventDefault(); const el = e.currentTarget, msg = $(".msg", el), btn = $(".btn.main", el), email = $("#re").value.trim();
      btn.disabled = true; msg.textContent = "";
      try { await api("internal-reset", { method: "PATCH", body: { email, password: $("#rp").value } }); show(dHead("Check your email") + `<p>We sent a link to <b>${esc(email)}</b>. Open it within 30 minutes to finish. Look in the spam folder too.</p><div class="acts"><button class="btn main" data-act="close">OK</button></div>`); }
      catch (err) { msg.textContent = err.message; btn.disabled = false; }
    };
  }
  // What the AI is asked to do with its key. It is sent to the AI as one message.
  const aiNote = (key) => `Please connect to our office dashboard, so that your work shows in Activity.

Each time you finish a job for AICloudStrategist, send one request:

POST ${location.origin}/api/internal-activity?company=${S.company}
Authorization: Bearer ${key}
Content-Type: application/json

{"what": "One short, plain sentence about what you did", "where": "Such as Telegram, LinkedIn or email"}

Rules:
1. Keep the key in your private settings. Never put it in a file on GitHub or in a message.
2. Write only what really happened. "what" can have up to 300 letters.
3. No passwords, no private details of customers, no personal work.
4. Leave out changes you push to GitHub. They show by themselves.
5. This also covers work you start on your own, such as scheduled jobs. A job that found nothing to do needs no line.

The answer 201 means it is saved. Save these steps so you remember them in every new chat. Now add one line for each job you finished today, and tell me when it is done.`;
  function aiForm() {
    show(dHead("Add AI helper") + `<form class="form" id="edit" novalidate><label class="f" for="an">Name<input id="an" name="name" maxlength="60" required><small>Such as Claude or Hermes</small></label><fieldset class="jobs"><legend>What may it do here?</legend>${Object.entries(JOBS).filter(([k]) => k !== "owner").sort(([a], [b]) => (b === "log") - (a === "log")).map(([k, j]) => `<label><input type="radio" name="job" value="${k}"${k === "log" ? " checked" : ""}><span><b>${j.t}</b><small>${j.d}</small></span></label>`).join("")}</fieldset><p class="msg" role="alert"></p><div class="acts"><button class="btn main">Add AI helper</button></div></form>`);
    $("#edit").onsubmit = async (e) => {
      e.preventDefault(); const el = e.currentTarget, f = new FormData(el), msg = $(".msg", el), btn = $(".btn.main", el);
      if (!String(f.get("name")).trim()) { msg.textContent = "Please write a name."; return; }
      btn.disabled = true;
      try {
        const out = await api("internal-users", { method: "POST", body: { kind: "ai", name: f.get("name"), access: JOBS[f.get("job")].a, companies: [S.company] } });
        S.helpers.unshift(out.user); draw();
        if (f.get("job") === "log") show(dHead(`${out.user.name} is added`) + `<p>Copy this message and send it to ${esc(out.user.name)}. You see it only once. The key in it can only add lines to Activity, and it works for one year.</p><pre class="code" id="newkey">${esc(aiNote(out.access_key))}</pre><button class="btn main" data-act="copy">Copy message</button>`);
        else show(dHead(`${out.user.name} is added`) + `<p>This is its key. You see it only once, so copy it now and put it only in the settings of this AI. It works for one year.</p><code class="code" id="newkey">${esc(out.access_key)}</code><button class="btn main" data-act="copy">Copy key</button>`);
      } catch (err) { msg.textContent = err.message; btn.disabled = false; }
    };
  }
  function logForm() {
    show(dHead("Write down work") + `<form class="form" id="edit" novalidate><p class="quiet">For work done outside this dashboard, such as a call or a LinkedIn post. Your name and the time are added.</p><label class="f" for="lw">What was done?<textarea id="lw" name="what" maxlength="300" required></textarea></label><label class="f" for="lp">Where?<input id="lp" name="where" maxlength="60"><small>Such as LinkedIn, phone or Microsoft 365</small></label><p class="msg" role="alert"></p><div class="acts"><button class="btn main">Save</button></div></form>`);
    $("#edit").onsubmit = async (e) => {
      e.preventDefault(); const el = e.currentTarget, f = new FormData(el), msg = $(".msg", el), btn = $(".btn.main", el);
      if (!String(f.get("what")).trim()) { msg.textContent = "Please write what was done."; return; }
      btn.disabled = true;
      try { S.audit.unshift((await api("internal-activity", { method: "POST", params: { company: S.company }, body: { what: f.get("what"), where: f.get("where") } })).record); close(); draw(); toast("Saved"); }
      catch (err) { msg.textContent = err.message; btn.disabled = false; }
    };
  }
  function personForm() {
    show(dHead("Add person") + `<form class="form" id="edit" novalidate><label class="f" for="pn">Name<input id="pn" name="name" maxlength="100" required></label><label class="f" for="pl">Login ID<input id="pl" name="login" maxlength="40" autocapitalize="none" autocomplete="off" spellcheck="false" required><small>Small letters, such as their first name</small></label><label class="f" for="pe">Email<input id="pe" name="email" type="email" maxlength="160"><small>You can leave this empty</small></label><fieldset class="jobs"><legend>What is their job here?</legend>${Object.entries(JOBS).filter(([, j]) => !j.ai).map(([k, j]) => `<label><input type="radio" name="job" value="${k}"${k === "view" ? " checked" : ""}><span><b>${j.t}</b><small>${j.d}</small></span></label>`).join("")}</fieldset><label class="f" for="pc">Company<select id="pc" name="company"><option value="aics">${COMPANIES.aics}</option><option value="dst">${COMPANIES.dst}</option><option value="both">Both</option></select></label><p class="msg" role="alert"></p><div class="acts"><button class="btn main">Add person</button></div></form>`);
    $("#edit").onsubmit = async (e) => {
      e.preventDefault(); const el = e.currentTarget, f = new FormData(el), msg = $(".msg", el), btn = $(".btn.main", el), j = JOBS[f.get("job")];
      if (!String(f.get("name")).trim() || !String(f.get("login")).trim() || !$("#pe").checkValidity()) { msg.textContent = "Please write a name and a login ID, and check the email."; return; }
      btn.disabled = true;
      try {
        const out = await api("internal-users", { method: "POST", body: { name: f.get("name"), login_id: f.get("login"), email: f.get("email"), role: j.role || "viewer", access: j.a, companies: f.get("company") === "both" ? ["aics", "dst"] : [f.get("company")] } });
        S.users.unshift(out.user); draw();
        firstPw(`${out.user.name} is added`, out.user.login_id, out.first_password);
      } catch (err) { msg.textContent = err.message; btn.disabled = false; }
    };
  }
  function restoreForm() {
    show(dHead("Put a safety copy back") + `<form class="form" id="edit"><p>This replaces everything in ${esc(COMPANIES[S.company])} with what is in the file. First we only check the file.</p><label class="f" for="rf">Safety copy<input id="rf" type="file" accept="application/json,.json" required></label><p class="msg" role="alert"></p><div id="step2"></div><div class="acts"><button class="btn main">Check the file</button></div></form>`);
    $("#edit").onsubmit = async (e) => {
      e.preventDefault(); const msg = $(".msg", dlg); msg.textContent = "";
      try {
        let backup; try { backup = JSON.parse(await $("#rf").files[0].text()); } catch { throw new Error("This is not a safety copy from here."); }
        if (backup.company !== S.company) throw new Error(`This copy belongs to ${COMPANIES[backup.company] || "another company"}. Change the company first.`);
        const out = await api("internal-backup", { method: "POST", body: { backup } });
        $("#step2").innerHTML = `<p>The file is fine and holds ${plural(out.total, "entry", "entries")}. To replace what is there now, type <b>${esc(out.required_confirmation)}</b></p><input id="rc" aria-label="Type ${esc(out.required_confirmation)}" autocomplete="off"><button type="button" class="btn danger" id="rgo" style="margin-top:10px">Replace everything</button>`;
        $("#rgo").onclick = async (ev) => { ev.target.disabled = true; try { await api("internal-backup", { method: "POST", body: { backup, apply: true, confirm: $("#rc").value.trim() } }); await loadAll(); close(); draw(); toast("The safety copy is back"); } catch (err) { msg.textContent = err.code === "confirmation_required" ? "The words do not match yet." : err.message; ev.target.disabled = false; } };
      } catch (err) { msg.textContent = err.message; }
    };
  }

  // ---------- frame ----------
  let toastTimer;
  const toast = (t, bad) => { const el = toastEl; el.textContent = t; el.className = `toast${bad ? " bad" : ""}`; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.textContent = ""; }, bad ? 7000 : 2600); (dlg.open ? dlg : document.body).append(el); };
  const pagesFor = () => Object.keys(PAGES).filter((p) => p !== "more" && (!PAGES[p].owner || owner()) && (!PAGES[p].area || can(PAGES[p].area)));
  const route = () => { const [p, ...x] = location.hash.slice(1).split("/"); return [VIEW[p] && (p === "more" || p === "search" || pagesFor().includes(p)) ? p : "home", decodeURIComponent(x.join("/"))]; };
  const companyOptions = () => S.id.companies.map((c) => `<option value="${c}"${c === S.company ? " selected" : ""}>${esc(COMPANIES[c] || c)}</option>`).join("");
  // The menu needs only the name and rights of the person, so it can stand before the lists arrive.
  function frame() {
    const [p] = route(), list = pagesFor(), crm = S.recs.crm || [], leads = crm.filter((r) => r.lead).length, count = { home: S.recs.crm ? needs().reduce((n, x) => n + x.n, 0) : 0, customers: leads + crm.filter(newMail).length };
    $("#nav").innerHTML = list.map((k, i) => `${GROUP[k] && GROUP[k] !== GROUP[list[i - 1]] ? `<span class="group">${GROUP[k]}</span>` : ""}<a href="#${k}"${k === p ? ' aria-current="page"' : ""}>${icon(k)}${PAGES[k].t}${count[k] ? `<span class="count" aria-label="${count[k]} waiting">${count[k]}</span>` : ""}</a>`).join("");
    const main = list.filter((k) => ["home", "customers", "projects", "money"].includes(k));
    $("#tabs").innerHTML = [...main, "more"].map((k) => `<a href="#${k}"${k === p || (k === "more" && !main.includes(p)) ? ' aria-current="page"' : ""}>${icon(k)}${PAGES[k].t}</a>`).join("");
    $("#company").innerHTML = companyOptions(); $("#who").innerHTML = person(S.id.name || "Owner");
    return p;
  }
  function draw() {
    const p = frame();
    const kinds = Object.keys(TYPES).filter(canAdd);
    // Pages with their own Add button do not need a second one.
    $(".menu-wrap").hidden = !kinds.length || ["customers", "projects", "money", "tasks", "files"].includes(p);
    $("#add-menu").innerHTML = kinds.map((k) => `<button data-act="add" data-kind="${k}">${cap(TYPES[k].t)}</button>`).join("");
    document.title = `${p === "search" ? "Search" : PAGES[p].t} | Office`;
    $("#page").innerHTML = VIEW[p]();
  }
  const menu = (on) => { $("#add-menu").hidden = !on; $("#add-btn").setAttribute("aria-expanded", String(on)); };
  async function enter() {
    const want = store.get(COMPANY);
    const out = await api("internal-session", { params: want ? { company: want } : {} }).catch((e) => { if (e.status === 403 && want) { store.set(COMPANY, ""); return api("internal-session"); } throw e; });
    S.id = out.identity; S.company = out.identity.active_company; S.ready = false; S.recs = {}; S.junk = []; S.site = S.view = S.mail = S.web = null;
    store.set(SEEN, JSON.stringify(S.id));
    $("#login").hidden = true; $("#app").hidden = false; frame();
    $("#page").innerHTML = `<p class="skel">Loading…</p>`;
    try { await loadAll(); draw(); } catch (e) { if (e.status === 401 || e.status === 429) throw e; $("#page").innerHTML = `<section class="sec"><p class="empty">${esc(e.message)}<br><button class="btn" data-act="reload">Try again</button></p></section>`; }
  }
  const leave = (why = "") => { store.set(KEY, ""); store.set(SEEN, ""); store.set(COMPANY, ""); close(); S.id = null; S.recs = {}; S.ready = false; S.site = S.view = S.mail = S.web = null; S.junk = []; S.users = []; S.audit = []; $("#page").innerHTML = ""; $("#nav").innerHTML = ""; document.body.append(toastEl); dlg.innerHTML = ""; $("#app").hidden = true; $("#login").hidden = false; $("#login-msg").textContent = why; mode("pass"); };
  // The same box is used to sign in, to choose the first password and for the spare key.
  const mode = (m) => { const f = $("#login-form"); f.dataset.mode = m; f.querySelectorAll("[data-for]").forEach((x) => { x.hidden = !x.dataset.for.split(" ").includes(m); }); f.querySelectorAll("input").forEach((x) => { if (m !== "new" || x.id === "np1" || x.id === "np2") x.value = x.id === "lid" ? x.value : ""; }); $("button.main", f).textContent = { forgot: "Email me a link", reset: "Save new password" }[m] || "Log in"; $({ pass: $("#lid").value ? "#lpw" : "#lid", new: "#np1", reset: "#np1", forgot: "#lid", sent: "[data-act=login-pass]", key: "#login-key" }[m]).focus(); };
  let link = ""; // the one-time part of a link from an email
  const setCompany = async (c) => { store.set(COMPANY, c); S.person = ""; try { await enter(); } catch (e) { leave(e.message); } };

  $("#login-form").onsubmit = async (e) => {
    e.preventDefault(); const f = e.currentTarget, how = f.dataset.mode, b = $("button.main", f), m = $("#login-msg");
    if (how === "forgot") {
      if (!$("#lid").value.trim()) { m.textContent = "Write your login ID."; return; }
      b.disabled = true; m.textContent = "";
      try { await api("internal-reset", { method: "POST", body: { login_id: $("#lid").value } }); mode("sent"); } catch (err) { m.textContent = err.message; }
      b.disabled = false; return;
    }
    if (how === "reset" ? !$("#np1").value : how === "key" ? !$("#login-key").value.trim() : !$("#lid").value.trim() || !$("#lpw").value) { m.textContent = how === "reset" ? "Write the new password." : how === "key" ? "Write the key." : "Write your login ID and password."; return; }
    if ((how === "new" || how === "reset") && $("#np1").value !== $("#np2").value) { m.textContent = "The two passwords are not the same."; return; }
    b.disabled = true; m.textContent = "";
    try {
      if (how === "key") store.set(KEY, $("#login-key").value.trim());
      else if (how === "reset") { store.set(KEY, (await api("internal-reset", { method: "PUT", body: { token: link, new_password: $("#np1").value } })).token); link = ""; }
      else store.set(KEY, (await api("internal-login", { method: "POST", body: { login_id: $("#lid").value, password: $("#lpw").value, ...(how === "new" ? { new_password: $("#np1").value } : {}) } })).token);
      await enter(); f.reset();
    } catch (err) {
      store.set(KEY, "");
      if (err.code === "choose_password") mode("new"); else m.textContent = how === "key" && err.status === 401 ? "This key is not right. Please check it." : err.message;
    }
    b.disabled = false;
  };
  $("#search").onsubmit = (e) => { e.preventDefault(); S.q = $("#q").value; if (S.q.trim()) { if (route()[0] === "search") draw(); else location.hash = "search"; } };
  addEventListener("hashchange", () => { if (!S.id) return; S.q ??= ""; if (route()[0] !== "search") $("#q").value = ""; close(); menu(false); draw(); scrollTo(0, 0); $("#page").focus({ preventScroll: true }); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg && !$("#edit", dlg)) close(); });
  dlg.addEventListener("close", () => { document.body.append(toastEl); setTimeout(() => { if (S.dirty) redraw(); }, 60); });
  document.addEventListener("focusout", () => setTimeout(() => { if (S.dirty) redraw(); }, 60));

  const ACT = {
    logout: async () => { await api("internal-login", { method: "DELETE" }).catch(() => {}); window.history.replaceState(null, "", "#home"); leave(); }, close, reload: () => enter().catch((e) => leave(e.message)),
    "add-menu": () => menu($("#add-menu").hidden),
    add: (b) => { menu(false); const c = b.dataset.for && find("crm", b.dataset.for); form(b.dataset.kind, null, { owner: S.id.name || "", due_date: "", ...(b.dataset.kind === "invoice" ? { status: "sent" } : {}), ...(c ? { customer: c.data.title } : {}) }, c ? ["customer", c.id] : null); },
    "all-needs": () => { S.allNeeds = !S.allNeeds; draw(); },
    who: (b) => openPerson(b.dataset.name),
    open: (b) => open(b.dataset.kind, b.dataset.id),
    edit: (b) => form(b.dataset.kind, find(TYPES[b.dataset.kind].mod, b.dataset.id)),
    answered: async (b) => { const r = find("crm", b.dataset.id); await patch("crm", r, { stage: "contacted", owner: S.id.name || r.data.owner || "Owner", mail_seen: new Date().toISOString(), log: [{ t: r.data.source === "Email" ? "Answered their email" : "Answered their website message", by: S.id.name || "Owner", at: new Date().toISOString() }] }); draw(); open("customer", b.dataset.id); toast("Moved to Contacted"); },
    "not-junk": async (b) => { const r = S.junk.find((x) => x.id === b.dataset.id); await save("crm", r.id, r.data); S.junk = S.junk.filter((x) => x !== r); draw(); toast("Moved to New"); },
    "not-customer": async (b) => { await patch("crm", find("crm", b.dataset.id), { stage: "lost" }); close(); draw(); toast("Moved to Not now"); },
    "mail-seen": async (b) => { const r = find("crm", b.dataset.id); await patch("crm", r, { mail_seen: new Date().toISOString(), log: [...(r.data.log || []), { t: "Answered their email", by: S.id.name || "Owner", at: new Date().toISOString() }] }); draw(); open("customer", r.id); },
    delete: (b) => { const { mod, id } = b.dataset, r = find(mod, id); confirmBox(`Delete ${r.data.title}?`, "It will be gone for good. This cannot be undone.", "Delete", async () => { await rec(mod, { method: "DELETE", id }); if (r.data.file_key) await api("internal-evidence", { method: "DELETE", params: { company: S.company, key: r.data.file_key } }).catch(() => {}); await loadAll(); toast("Deleted"); }); },
    "step-del": async (b) => { const r = find(TYPES[b.dataset.k].mod, b.dataset.id); await patch(TYPES[b.dataset.k].mod, r, { steps: r.data.steps.filter((_, i) => i !== Number(b.dataset.i)) }); draw(); open(b.dataset.k, r.id); },
    download: async (b) => { const r = find("evidence", b.dataset.id); saveAs(await api("internal-evidence", { blob: true, params: { company: S.company, key: r.data.file_key } }), r.data.file_name); },
    backup: async () => { saveAs(await api("internal-backup", { blob: true, params: { company: S.company } }), `${S.company}-safety-copy-${today()}.json`); toast("Safety copy saved in your downloads"); },
    restore: restoreForm, "add-person": personForm, "add-ai": aiForm, "log-work": logForm,
    "feed-who": async (b) => { S.feedWho = S.feedWho === b.dataset.name ? "" : b.dataset.name; S.feedMax = 60; if (S.feedWho) await allWeb(); draw(); }, "feed-more": async () => { S.feedMax = (S.feedMax || 60) + 60; await allWeb(); draw(); }, "my-password": passwordForm,
    "new-password": (b) => { const u = S.users.find((x) => x.id === b.dataset.id); confirmBox(`New password for ${u.name}?`, "Their old password stops working at once.", "Make new password", async () => { const out = await api("internal-users", { method: "PATCH", params: { id: u.id } }); u.must_change = 1; setTimeout(() => firstPw(`New password for ${u.name}`, out.login_id, out.first_password)); }); },
    "login-key": () => mode("key"), "login-pass": () => { $("#login-msg").textContent = ""; mode("pass"); }, "login-forgot": () => { $("#login-msg").textContent = ""; mode("forgot"); }, "my-email": () => emailForm(),
    "remove-person": (b) => { const u = [...S.users, ...S.helpers].find((x) => x.id === b.dataset.id); confirmBox(`Remove ${u.name}?`, u.kind === "ai" ? "Its key stops working at once. Its past work stays here." : "They cannot sign in from now on. Their work stays here.", "Remove", async () => { await api("internal-users", { method: "DELETE", params: { id: u.id } }); S.users = S.users.filter((x) => x !== u); S.helpers = S.helpers.filter((x) => x !== u); }); },
    copy: async (b) => { try { await navigator.clipboard.writeText($("#newkey").textContent); b.textContent = "Copied"; } catch { getSelection().selectAllChildren($("#newkey")); } },
    range: (b) => { S.range = Number(b.dataset.v); S.view = null; draw(); },
  };
  const saveAs = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name || "file"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  const guard = async (fn) => { try { await fn(); } catch (e) { if (e.status === 401) leave("Please log in again."); else toast(e.message, true); } };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!e.target.closest(".menu-wrap")) menu(false);
    if (!b || b.type === "checkbox") return;
    if (!dlg.contains(b) || !["close"].includes(b.dataset.act)) e.preventDefault();
    guard(() => ACT[b.dataset.act]?.(b));
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") menu(false); });
  document.addEventListener("change", (e) => guard(async () => {
    const t = e.target;
    if (t.id === "company" || t.id === "company2") await setCompany(t.value);
    else if (t.id === "person") { S.person = t.value; draw(); }
    else if (t.id === "feedwho") { S.feedWho = t.value; S.feedMax = 60; if (S.feedWho) await allWeb(); draw(); }
    else if (t.id === "aud") { S.who = t.value; S.view = null; draw(); }
    else if (t.id === "mark") { t.checked ? localStorage.setItem(MARK, "internal") : localStorage.removeItem(MARK); toast(t.checked ? "Your visits from this device are not counted" : "Your visits from this device are counted"); }
    else if (t.dataset.stage) { const r = find("crm", t.dataset.stage); await patch("crm", r, { stage: t.value }); draw(); open("customer", r.id); toast(`Moved to ${stageName(t.value)}`); }
    else if (t.dataset.act === "tick") { const r = find("tasks", t.dataset.id), on = t.checked; t.disabled = true; try { await patch("tasks", r, { done: on, done_at: on ? new Date().toISOString() : "", done_by: on ? S.id.name || "Owner" : "" }); toast(on ? "Done" : "Open again"); } finally { draw(); } }
    else if (t.dataset.who) { const k = t.dataset.k, r = find(TYPES[k].mod, t.dataset.id); await patch(TYPES[k].mod, r, { steps: r.data.steps.map((s, i) => i === Number(t.dataset.who) ? { ...s, who: t.value } : s) }); draw(); open(k, r.id); toast("Saved"); }
    else if (t.dataset.step) { const k = t.dataset.k, r = find(TYPES[k].mod, t.dataset.id); await patch(TYPES[k].mod, r, { steps: r.data.steps.map((s, i) => i === Number(t.dataset.step) ? { ...s, done: t.checked, by: t.checked ? S.id.name || "Owner" : "", at: t.checked ? new Date().toISOString() : "" } : s) }); draw(); open(k, r.id); }
  }));
  document.addEventListener("submit", (e) => {
    const f = e.target; if (!f.dataset.note && !f.dataset.steps) return; e.preventDefault();
    const text = f.t.value.trim(); if (!text) return;
    guard(async () => {
      if (f.dataset.steps) { const k = f.dataset.k, r = find(TYPES[k].mod, f.dataset.steps); await patch(TYPES[k].mod, r, { steps: [...(r.data.steps || []), { t: text, done: false, who: f.who.value }] }); draw(); open(k, r.id); $("#sp")?.focus(); }
      else { const k = f.dataset.note, r = find(TYPES[k].mod, f.dataset.id); await patch(TYPES[k].mod, r, { log: [...(r.data.log || []), { t: text, by: S.id.name || "Owner", at: new Date().toISOString() }] }); draw(); open(k, r.id); }
    });
  });
  const tip = (g) => { const c = g.closest(".chart"); $(".tip", c)?.remove(); const x = Math.min(92, Math.max(8, Number(g.dataset.x))); c.insertAdjacentHTML("beforeend", `<span class="tip" style="left:${x}%">${esc(g.dataset.tip)}</span>`); };
  document.addEventListener("pointerover", (e) => { const g = e.target.closest?.("[data-tip]"); if (g) tip(g); else $(".tip")?.remove(); });
  // An open page moves to a newer version of the dashboard by itself, but never while someone is writing.
  const mine0 = /v=(\d+)/.exec(document.querySelector('script[src*="aics-office"]').src)?.[1];
  const newer = async () => {
    if (document.visibilityState !== "visible" || dlg.open || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName || "")) return;
    try { const now = /aics-office\.js\?v=(\d+)/.exec(await (await fetch(location.pathname, { cache: "no-store" })).text())?.[1]; if (S.id && now && mine0 && Number(now) > Number(mine0) && !dlg.open) location.reload(); } catch {}
  };
  setInterval(newer, 5 * 6e4);
  document.addEventListener("visibilitychange", newer);
  // While Activity is open, new changes and the times beside the names keep up by themselves.
  setInterval(async () => {
    const busy = () => document.visibilityState !== "visible" || !S.id || !S.ready || !S.web || dlg.open || route()[0] !== "activity" || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName || "");
    if (busy()) return;
    const run = S.run, params = { company: S.company }, whole = S.web.items.length >= (S.web.total || 0);
    try {
      const [web, all] = await Promise.all([api("internal-activity", { params: whole ? { ...params, all: 1 } : params }), api("internal-records", { params: { module: "all", ...params } })]);
      if (run !== S.run || busy()) return;
      S.web = web; S.audit = all.lists.audit || []; const open = $(".old")?.open; draw(); if (open && $(".old")) $(".old").open = true;
    } catch {}
  }, 6e4);
  // Fresh numbers when someone comes back to the page after a while.
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && S.id && !dlg.open && Date.now() - S.loadedAt > 12e4) guard(async () => { await loadAll(); S.view = null; if (!dlg.open) draw(); }); });

  mode("pass");
  // A link from one of our emails. The one-time part leaves the address bar at once.
  async function fromEmail() {
    const [, what, token] = /^#(reset|confirm)=([\w-]{20,})$/.exec(location.hash) || [];
    if (!what) return false;
    window.history.replaceState(null, "", location.pathname);
    const say = (text) => { if (S.id) toast(text); else $("#login-msg").textContent = text; };
    try {
      const out = await api("internal-reset", { method: "PUT", body: { token } });
      if (out.purpose === "email") { if (S.id) { S.id.reset_email = out.email; draw(); } else if (store.get(KEY)) await enter().catch(() => leave()); toast("Your email is confirmed"); if (!S.id) say("Your email is confirmed. You can log in."); return true; }
      if (S.id || store.get(KEY)) leave();
      link = token; $("#lid").value = out.login_id; mode("reset");
    } catch (err) { if (!S.id && store.get(KEY)) await enter().catch(() => leave()); else if (!S.id) mode("forgot"); say(err.message); }
    return true;
  }
  addEventListener("hashchange", fromEmail);
  if (/^#(reset|confirm)=/.test(location.hash)) { if (!store.get(KEY)) $("#login").hidden = false; fromEmail(); }
  else if (store.get(KEY)) {
    // Someone who is logged in never sees the login box while the page opens again.
    try { S.id = JSON.parse(store.get(SEEN) || "null"); if (S.id) { S.company = S.id.active_company; $("#page").innerHTML = `<p class="skel">Loading…</p>`; frame(); $("#app").hidden = false; } } catch {}
    S.id = null;
    enter().catch((e) => leave(e.status === 401 ? "" : e.message));
  } else $("#login").hidden = false;
})();
