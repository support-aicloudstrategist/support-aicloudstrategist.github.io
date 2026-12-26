(() => {
  "use strict";

  const ROOT_ATTRIBUTE = "data-aics-global-nav";
  const FOOTER_ATTRIBUTE = "data-aics-global-footer";
  const MOBILE_BREAKPOINT = "(max-width: 1020px)";

  const PRIMARY_LINKS = Object.freeze([
    { label: "Home", href: "/" },
    { label: "About", href: "/about/" },
  ]);

  const MEGA_GROUPS = Object.freeze([
    {
      heading: "Enterprise AI",
      kind: "enterprise",
      items: Object.freeze([
        { label: "Production AI Assurance", href: "/services/ai-mlops/", icon: "test", description: "Find out if your AI is ready to launch." },
        { label: "AI Systems & Agents", href: "/services/ai-automation/", icon: "agent", description: "AI that does the work and asks when it matters." },
        { label: "AI FinOps & Cloud Costs", href: "/services/cloud-finops/", icon: "cost", description: "Know what each cost is for and who owns it." },
        { label: "AI Security & Compliance", href: "/services/cloud-security/", icon: "lock", description: "Limits on what your AI can open and share." },
        { label: "Managed AI Operations", href: "/services/devops-observability/", icon: "pulse", description: "Catch problems before your customers do." },
      ]),
    },
    {
      heading: "Business Growth Systems",
      kind: "growth",
      items: Object.freeze([
        { label: "Get Online", kind: "Websites", href: "/services/website-digital-presence/", icon: "growth", description: "A website that makes people want to call you." },
        { label: "Get Found", kind: "Digital marketing", href: "/growth-control-os/", icon: "growth", description: "SEO, ads and social media that bring people to you." },
        { label: "Get Leads", kind: "Lead capture and follow-up", href: "/lead-capture-follow-up/", icon: "growth", description: "Every enquiry saved, answered and followed up." },
        { label: "Get Trusted", kind: "Privacy and customer trust", href: "/trust-compliance/", icon: "growth", description: "Clear privacy, consent and safe customer data." },
        { label: "Get Growing", kind: "Growth OS", href: "/get-growing/", icon: "growth", description: "All four, working as one system." },
      ]),
    },
    {
      heading: "AI Creative Studio",
      kind: "creative",
      href: "/ai-creative-studio/",
      capabilities: Object.freeze([
        "Advertisements",
        "Product films",
        "Product visuals",
        "Brand campaigns",
        "Short films",
        "Reels",
      ]),
    },
  ]);

  const ICONS = Object.freeze({
    test: '<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="8.5"></circle><path d="m8.3 12.2 2.5 2.5 5-5.2"></path></svg>',
    agent: '<svg viewBox="0 0 24 24" focusable="false"><rect x="4.5" y="8" width="15" height="11" rx="3"></rect><path d="M12 4.5V8M9 13v1M15 13v1"></path></svg>',
    cost: '<svg viewBox="0 0 24 24" focusable="false"><path d="M4 20h16M6.5 17V6M12 17v-7M17.5 17v-3.5"></path></svg>',
    lock: '<svg viewBox="0 0 24 24" focusable="false"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5"></rect><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"></path></svg>',
    pulse: '<svg viewBox="0 0 24 24" focusable="false"><path d="M3 12h4.5l2.5-6 4 12 2.5-6H21"></path></svg>',
    presence: '<svg viewBox="0 0 24 24" focusable="false"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"></rect><path d="M3.5 8.5h17M8 4.5v4M16.5 13.5l1 1 2-2M7 13h5M7 16h7"></path></svg>',
    intelligence: '<svg viewBox="0 0 24 24" focusable="false"><path d="M4 5h16l-6.5 7.2V18l-3 1.5v-7.3z"></path><circle cx="17.5" cy="6.5" r="2.5"></circle><path d="M17.5 3v1M17.5 9v1M14 6.5h1M20 6.5h1"></path></svg>',
    trust: '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 3l7 3.5v5.2c0 4.3-2.9 7.5-7 9.3-4.1-1.8-7-5-7-9.3V6.5z"></path><path d="M8.8 12.1l2 2 4.6-4.6"></path></svg>',
    operations: '<svg viewBox="0 0 24 24" focusable="false"><path d="M5.1 8.2A8 8 0 0 1 19 7l1.3 2.4M18.9 15.8A8 8 0 0 1 5 17l-1.3-2.4"></path><path d="M20.3 5.2v4.2h-4.2M3.7 18.8v-4.2h4.2"></path><circle cx="12" cy="12" r="2.5"></circle></svg>',
    mail: '<svg viewBox="0 0 24 24" focusable="false"><path d="M4 6.5h16v11H4z"></path><path d="m5 8 7 5 7-5"></path></svg>',
    phone: '<svg viewBox="0 0 24 24" focusable="false"><path d="M7.2 4.5 9.8 8 8.2 9.8c1.2 2.5 3.3 4.5 5.8 5.7l1.7-1.6 3.8 2.5-.8 3c-.2.7-.8 1.1-1.5 1.1C9.7 20 4 14.3 3.5 6.8c0-.7.4-1.3 1.1-1.5z"></path></svg>',
  });

  const CTA = Object.freeze({ label: "Talk to us", href: "/contact.html" });

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[character]);

  const normalisePath = (value) => {
    let path = String(value || "/");
    try {
      path = new URL(path, window.location.origin).pathname;
    } catch {
      path = path.split(/[?#]/)[0];
    }
    path = path.replace(/index\.html$/i, "");
    if (path === "/") return path;
    return path.endsWith("/") ? path : `${path}/`;
  };

  const isCurrent = (href) => !href.includes("#") && normalisePath(window.location.pathname) === normalisePath(href);

  const linkMarkup = ({ label, href }, className = "aics-nav-link") => (
    `<a class="${className}" href="${escapeHtml(href)}"${isCurrent(href) ? ' aria-current="page"' : ""}>${escapeHtml(label)}</a>`
  );

  // The picture and film shown beside each service, the same as on its own page.
  const FILMS = Object.freeze({"/services/ai-mlops/":55,"/services/ai-automation/":16,"/services/cloud-finops/":50,"/services/cloud-security/":8,"/services/devops-observability/":101,"/services/website-digital-presence/":2,"/lead-capture-follow-up/":3,"/trust-compliance/":203,"/growth-control-os/":75,"/get-growing/":21});
  const STUDIO = "/assets/ai-creative-studio";
  const filmFor = (href) => (FILMS[href]
    ? { image: `/assets/hero/${FILMS[href]}${[21, 75].includes(FILMS[href]) ? "-still" : ""}.jpg`, video: `/assets/hero/${FILMS[href]}.mp4` }
    : { image: `${STUDIO}/images/studio-hero.jpg`, video: `${STUDIO}/video/studio-hero-small.mp4` });

  const menuGroups = () => MEGA_GROUPS.map((group) => ({
    ...group,
    items: group.items || [{ label: "Ads, films and product pictures", href: group.href, description: "Ads, reels and product pictures made for your brand." }],
  }));

  const menuGroup = (group) => {
    const id = `aics-menu-${group.kind}`;
    return `
      <section class="wd-group wd-group--${group.kind}" aria-labelledby="${id}">
        <h2 class="wd-heading" id="${id}">${escapeHtml(group.heading)}</h2>
        ${group.items.map((item) => `<a class="wd-link" href="${escapeHtml(item.href)}"${isCurrent(item.href) ? ' aria-current="page"' : ""}><b>${escapeHtml(item.label)}${item.kind ? ` <small>${escapeHtml(item.kind)}</small>` : ""}</b><span>${escapeHtml(item.description)}</span></a>`).join("")}
      </section>`;
  };

  const megaMarkup = () => {
    const [enterprise, ...rest] = menuGroups();
    return `<div class="wd-col">${menuGroup(enterprise)}</div><div class="wd-col">${rest.map(menuGroup).join("")}</div>
      <div class="wd-stage" aria-hidden="true"><video muted loop playsinline preload="none" tabindex="-1"></video><p></p></div>`;
  };

  const createNavigation = () => {
    const root = document.createElement("div");
    root.className = "aics-global-nav";
    // Clear over the hero, a little darker once the page moves so the links stay readable.
    const settle = () => root.classList.toggle("is-down", window.scrollY > 8);
    window.addEventListener("scroll", settle, { passive: true });
    settle();
    root.setAttribute(ROOT_ATTRIBUTE, "");
    root.innerHTML = `
      <aside class="aics-utility-bar" data-aics-utility-bar aria-label="Contact details">
        <div class="aics-utility-inner">
          <span class="aics-utility-trust"><span class="aics-utility-status" aria-hidden="true"></span><span class="aics-utility-trust-copy">AI, growth and creative for your business</span><span class="aics-utility-mobile-copy">AI · Growth · Creative</span></span>
          <span class="aics-utility-contacts">
            <a href="mailto:contact@aicloudstrategist.com" aria-label="Email AICloudStrategist at contact@aicloudstrategist.com">${ICONS.mail}<span class="aics-utility-email">contact@aicloudstrategist.com</span><span class="aics-utility-email-short">Email</span></a>
            <span class="aics-utility-divider" aria-hidden="true"></span>
            <a href="tel:+91 87963 02608" aria-label="Call AICloudStrategist on +91 87963 02608">${ICONS.phone}<span>+91 87963 02608</span></a>
          </span>
        </div>
      </aside>
      <nav class="aics-nav-shell" aria-label="Primary navigation">
        <div class="aics-nav-bar">
          <a class="aics-nav-brand" href="/" aria-label="AICloudStrategist home">
            <img class="aics-nav-mark" src="/assets/brand/aics-logo.svg?v=ae1" width="54" height="43" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'aics-nav-mark aics-nav-mark-fallback',textContent:'AI',ariaHidden:'true'}))" />
            <picture class="aics-nav-name"><source media="(max-width: 1180px)" srcset="/assets/brand/aics-name-2.svg?v=ae1"><img src="/assets/brand/aics-name.svg?v=ae1" width="297" height="17" alt=""></picture>
          </a>
          <button class="aics-nav-mobile-toggle" type="button" aria-expanded="false" aria-controls="aics-primary-links" aria-label="Open navigation">
            <span></span><span></span><span></span>
          </button>
          <div class="aics-primary-links" id="aics-primary-links">
            ${linkMarkup(PRIMARY_LINKS[0])}
            <div class="aics-mega-trigger-wrap">
              <button class="aics-mega-trigger" type="button" aria-expanded="false" aria-controls="aics-mega-panel">
                <span>What We Do</span><span class="aics-nav-chevron" aria-hidden="true"></span>
              </button>
              <div class="aics-mega-panel" id="aics-mega-panel" hidden>
                <div class="wd">${megaMarkup()}</div>
              </div>
            </div>
            ${PRIMARY_LINKS.slice(1).map((link) => linkMarkup(link)).join("")}
            ${linkMarkup(CTA, "aics-nav-cta")}
          </div>
        </div>
      </nav>
    `;
    return root;
  };

  const footerLinkGroup = (heading, links, extraClass = "") => `
    <section class="aics-footer-group ${extraClass}">
      <h2>${escapeHtml(heading)}</h2>
      ${links.map((link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`).join("")}
    </section>
  `;

  const createFooter = () => {
    const footer = document.createElement("footer");
    footer.className = "aics-global-footer";
    footer.setAttribute(FOOTER_ATTRIBUTE, "");
    footer.innerHTML = `
      <div class="aics-footer-inner">
        <div class="aics-footer-grid">
          <section class="aics-footer-brand-block">
            <a class="aics-footer-brand" href="/" aria-label="AICloudStrategist home"><img class="aics-footer-mark" src="/assets/brand/aics-logo.svg?v=ae1" width="84" height="66" alt=""><img class="aics-footer-name" src="/assets/brand/aics-name-2.svg?v=ae1" width="216" height="63" alt=""></a>
            <p>We help businesses build AI, launch it safely and control what it costs.</p>
            <a class="aics-footer-primary-link" href="${CTA.href}">${CTA.label}<span aria-hidden="true">→</span></a>
          </section>
          ${footerLinkGroup("Enterprise AI", [
            { label: "Production AI Assurance", href: "/services/ai-mlops/" },
            { label: "AI Systems & Agents", href: "/services/ai-automation/" },
            { label: "AI FinOps & Cloud Costs", href: "/services/cloud-finops/" },
            { label: "AI Security & Compliance", href: "/services/cloud-security/" },
            { label: "Managed AI Operations", href: "/services/devops-observability/" },
          ])}
          ${footerLinkGroup("Company", [
            { label: "Why AICloudStrategist", href: "/#why-aics" },
            { label: "How we work", href: "/#engagement" },
            { label: "About", href: "/about/" },
            { label: "Contact", href: CTA.href },
          ])}
          ${footerLinkGroup("Growth & Creative", [
            { label: "Get Online", href: "/services/website-digital-presence/" },
            { label: "Get Leads", href: "/lead-capture-follow-up/" },
            { label: "Get Trusted", href: "/trust-compliance/" },
            { label: "Get Found", href: "/growth-control-os/" },
            { label: "Get Growing", href: "/get-growing/" },
            { label: "AI Creative Studio", href: "/ai-creative-studio/" },
          ], "aics-footer-practices")}
          <section class="aics-footer-contact">
            <h2>Contact</h2>
            <a href="mailto:contact@aicloudstrategist.com">contact@aicloudstrategist.com</a>
            <a href="tel:+91 87963 02608">+91 87963 02608</a>
            <p>Serving enterprises, mid-market companies and scale-ups worldwide.</p>
          </section>
        </div>
        <div class="aics-footer-bottom">
          <span>© AICloudStrategist</span>
          <span class="aics-footer-legal"><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></span>
          <span>Big or small, every business is welcome.</span>
        </div>
      </div>
    `;
    return footer;
  };

  const initialiseInteractions = (root) => {
    const mobileQuery = window.matchMedia(MOBILE_BREAKPOINT);
    const mobileToggle = root.querySelector(".aics-nav-mobile-toggle");
    const primaryLinks = root.querySelector(".aics-primary-links");
    const triggerWrap = root.querySelector(".aics-mega-trigger-wrap");
    const trigger = root.querySelector(".aics-mega-trigger");
    const panel = root.querySelector(".aics-mega-panel");
    const supportsPopover = typeof primaryLinks.showPopover === "function";
    let closeTimer = 0;

    // Large picture beside the list: it follows the service under the pointer or in focus.
    const stage = panel.querySelector(".wd-stage");
    const stageFilm = stage.querySelector("video");
    const stageText = stage.querySelector("p");
    const menuLinks = Array.from(panel.querySelectorAll(".wd-link"));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pictures = new Map();
    let shown = null;
    let filmTimer = 0;
    let aimTimer = 0;
    const picture = (link) => {
      if (!pictures.has(link)) {
        const image = new Image();
        image.alt = "";
        image.src = filmFor(link.getAttribute("href")).image;
        stage.prepend(image);
        pictures.set(link, image);
      }
      return pictures.get(link);
    };
    const showService = (link) => {
      if (mobileQuery.matches || !link) return;
      if (link === shown) { if (stageFilm.paused && stageFilm.src && !calm.matches) stageFilm.play().catch(() => {}); return; }
      shown = link;
      menuLinks.forEach((other) => other.classList.toggle("is-shown", other === link));
      const current = picture(link);
      void current.offsetWidth;
      pictures.forEach((image) => image.classList.toggle("is-on", image === current));
      stageText.textContent = link.querySelector("span").textContent;
      stageText.classList.remove("is-in");
      void stageText.offsetWidth;
      stageText.classList.add("is-in");
      stageFilm.classList.remove("is-on");
      window.clearTimeout(filmTimer);
      if (calm.matches) return;
      filmTimer = window.setTimeout(() => {
        stageFilm.src = filmFor(link.getAttribute("href")).video;
        stageFilm.play().catch(() => {});
      }, 260);
    };
    stageFilm.addEventListener("playing", () => stageFilm.classList.add("is-on"));
    menuLinks.forEach((link) => {
      link.addEventListener("pointerenter", () => { window.clearTimeout(aimTimer); aimTimer = window.setTimeout(() => showService(link), 70); });
      link.addEventListener("pointerleave", () => window.clearTimeout(aimTimer));
      link.addEventListener("focus", () => showService(link));
    });
    stage.addEventListener("click", () => { if (shown) shown.click(); });

    const setMegaOpen = (open, returnFocus = false) => {
      window.clearTimeout(closeTimer);
      panel.hidden = !open;
      panel.setAttribute("aria-hidden", String(!open));
      triggerWrap.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", String(open));
      if (open) {
        showService(shown || menuLinks.find((link) => link.hasAttribute("aria-current")) || menuLinks[0]);
        menuLinks.forEach((link) => { if (!mobileQuery.matches) picture(link); });
      } else {
        window.clearTimeout(filmTimer);
        stageFilm.pause();
      }
      if (open && mobileQuery.matches) {
        window.requestAnimationFrame(() => {
          primaryLinks.scrollTop = 0;
          panel.scrollTop = 0;
        });
      }
      if (!open && returnFocus) trigger.focus();
    };

    const setMobileOpen = (open) => {
      primaryLinks.classList.toggle("is-open", open);
      mobileToggle.setAttribute("aria-expanded", String(open));
      mobileToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");

      if (open && mobileQuery.matches && supportsPopover) {
        const navBottom = root.querySelector(".aics-nav-shell").getBoundingClientRect().bottom;
        primaryLinks.style.setProperty("--aics-mobile-nav-top", `${Math.max(0, Math.round(navBottom))}px`);
        primaryLinks.setAttribute("popover", "manual");
        try {
          if (!primaryLinks.matches(":popover-open")) primaryLinks.showPopover();
        } catch {
          primaryLinks.removeAttribute("popover");
        }
      }

      if (!open) {
        setMegaOpen(false, false);
        if (supportsPopover) {
          try {
            if (primaryLinks.matches(":popover-open")) primaryLinks.hidePopover();
          } catch {
            primaryLinks.removeAttribute("popover");
          }
        }
        primaryLinks.removeAttribute("popover");
        primaryLinks.style.removeProperty("--aics-mobile-nav-top");
      }
    };

    const scheduleClose = () => {
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => setMegaOpen(false, false), 220);
    };

    const cancelClose = () => window.clearTimeout(closeTimer);

    mobileToggle.addEventListener("click", () => {
      setMobileOpen(mobileToggle.getAttribute("aria-expanded") !== "true");
    });

    trigger.addEventListener("click", () => {
      if (mobileQuery.matches) setMegaOpen(trigger.getAttribute("aria-expanded") !== "true", false);
      else setMegaOpen(true, false);
    });

    trigger.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      setMegaOpen(true, false);
      const links = panel.querySelectorAll("a");
      const target = event.key === "ArrowDown" ? links[0] : links[links.length - 1];
      if (target) window.requestAnimationFrame(() => target.focus());
    });

    panel.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      const links = Array.from(panel.querySelectorAll("a"));
      const currentIndex = links.indexOf(document.activeElement);
      if (currentIndex < 0 || !links.length) return;
      event.preventDefault();
      let nextIndex = currentIndex;
      if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % links.length;
      if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + links.length) % links.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = links.length - 1;
      links[nextIndex].focus();
    });

    triggerWrap.addEventListener("pointerenter", () => {
      cancelClose();
      if (!mobileQuery.matches) setMegaOpen(true, false);
    });
    triggerWrap.addEventListener("pointerleave", () => {
      if (!mobileQuery.matches) scheduleClose();
    });
    triggerWrap.addEventListener("focusout", (event) => {
      if (!mobileQuery.matches && !triggerWrap.contains(event.relatedTarget)) scheduleClose();
    });

    root.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (trigger.getAttribute("aria-expanded") === "true") {
        event.preventDefault();
        setMegaOpen(false, true);
      } else if (mobileToggle.getAttribute("aria-expanded") === "true") {
        event.preventDefault();
        setMobileOpen(false);
        mobileToggle.focus();
      }
    });

    root.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (link && mobileQuery.matches) setMobileOpen(false);
    });

    document.addEventListener("pointerdown", (event) => {
      if (!triggerWrap.contains(event.target)) setMegaOpen(false, false);
      if (
        mobileQuery.matches
        && mobileToggle.getAttribute("aria-expanded") === "true"
        && !primaryLinks.contains(event.target)
        && !mobileToggle.contains(event.target)
      ) {
        setMobileOpen(false);
      }
    });

    const handleViewportChange = () => {
      setMegaOpen(false, false);
      setMobileOpen(false);
    };
    if (typeof mobileQuery.addEventListener === "function") mobileQuery.addEventListener("change", handleViewportChange);
    else if (typeof mobileQuery.addListener === "function") mobileQuery.addListener(handleViewportChange);
  };

  const mount = () => {
    const navMount = document.querySelector("[data-aics-navigation-mount]");
    if (navMount && !document.querySelector(`[${ROOT_ATTRIBUTE}]`)) {
      const root = createNavigation();
      navMount.replaceWith(root);
      initialiseInteractions(root);
    }

    const footerMount = document.querySelector("[data-aics-footer-mount]");
    if (footerMount && !document.querySelector(`[${FOOTER_ATTRIBUTE}]`)) footerMount.replaceWith(createFooter());
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})();
