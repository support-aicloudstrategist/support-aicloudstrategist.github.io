document.querySelectorAll("[data-services]").forEach((root) => {
  "use strict";
  const tabs = Array.from(root.querySelectorAll(".sv-tab"));
  const phone = window.matchMedia("(max-width: 899px)");
  root.classList.add("is-ready");

  const open = (tab) => tabs.forEach((item) => {
    const active = item === tab;
    item.setAttribute("aria-expanded", String(active));
    document.getElementById(item.getAttribute("aria-controls")).hidden = !active;
  });

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      const closing = phone.matches && tab.getAttribute("aria-expanded") === "true";
      open(closing ? null : tab);
      if (phone.matches && !closing) {
        const header = document.querySelector(".aics-global-nav");
        const offset = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
        if (tab.getBoundingClientRect().top < offset) window.scrollBy(0, tab.getBoundingClientRect().top - offset - 12);
      }
    });
    tab.addEventListener("keydown", (event) => {
      const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      tabs[(index + step + tabs.length) % tabs.length].focus();
    });
  });
  phone.addEventListener("change", () => {
    if (!phone.matches && !tabs.some((tab) => tab.getAttribute("aria-expanded") === "true")) open(tabs[0]);
  });
  // A link such as /#gv-tab-5 opens that service.
  const linked = () => {
    const tab = tabs.find((item) => `#${item.id}` === location.hash);
    if (tab) { root.classList.add("is-picked"); open(tab); }
    return tab;
  };
  if (!linked()) open(tabs[0]);
  window.addEventListener("hashchange", linked);

  // On larger screens the scenes play in turn all the time. A picked scene stays a little longer, then they carry on.
  // They wait only while the pointer is on the scene's own button, or someone is using the keyboard here.
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const playing = !calm.matches;
  let visible = false;
  let held = false;
  const sync = () => {
    root.classList.toggle("is-playing", playing && !phone.matches);
    root.classList.toggle("is-held", held || !visible);
  };
  root.addEventListener("animationend", (event) => {
    if (event.animationName !== "svProgress" || !playing || phone.matches) return;
    const current = tabs.findIndex((tab) => tab.getAttribute("aria-expanded") === "true");
    root.classList.remove("is-picked");
    open(tabs[(current + 1) % tabs.length]);
  });
  tabs.forEach((tab) => tab.addEventListener("click", () => root.classList.add("is-picked")));
  root.querySelectorAll(".sv-text a").forEach((link) => {
    link.addEventListener("pointerenter", () => { held = true; sync(); });
    link.addEventListener("pointerleave", () => { held = false; sync(); });
  });
  root.addEventListener("focusin", (event) => { held = event.target.matches(":focus-visible"); sync(); });
  root.addEventListener("focusout", () => { held = false; sync(); });
  phone.addEventListener("change", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !visible) { visible = true; root.classList.remove("is-waiting"); }
      else if (!entry.isIntersecting) visible = false;
      sync();
    }, { threshold: 0.3 }).observe(root);
    root.classList.add("is-waiting");
  } else visible = true;
  sync();
});

// Hero: three wrong answers, each stopped and fixed, played in turn.
document.querySelectorAll("[data-hero-scene]").forEach((scene) => {
  "use strict";
  const rounds = Array.from(scene.querySelectorAll(".hp-round"));
  const picks = Array.from(scene.querySelectorAll(".hp-picks button"));
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const show = (index) => {
    rounds.forEach((round, i) => { round.hidden = i !== index; });
    picks.forEach((pick, i) => pick.setAttribute("aria-pressed", String(i === index)));
  };
  picks.forEach((pick, index) => pick.addEventListener("click", () => {
    scene.classList.remove("is-playing");
    show(index);
  }));
  if (calm) return;
  scene.classList.add("is-ready", "is-playing");
  scene.addEventListener("animationend", (event) => {
    if (event.animationName !== "hpProgress" || !scene.classList.contains("is-playing")) return;
    show((picks.findIndex((pick) => pick.getAttribute("aria-pressed") === "true") + 1) % rounds.length);
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => scene.classList.toggle("is-away", !entry.isIntersecting), { threshold: 0.2 }).observe(scene);
  }
});
