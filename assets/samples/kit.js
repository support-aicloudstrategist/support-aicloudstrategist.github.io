/* Shared basics for the sample websites: gentle reveals, smooth jumps and scroll progress. */
window.kit = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");
  const eye = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); eye.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  // A closed picture has no visible area, so its parent is watched instead.
  const lift = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.querySelectorAll(":scope > .open-up").forEach((x) => x.classList.add("in")); lift.unobserve(e.target); } }), { rootMargin: "0px 0px -14% 0px" });
  const watch = (root = document) => { root.querySelectorAll(".up:not(.in)").forEach((x) => eye.observe(x)); root.querySelectorAll(".open-up:not(.in)").forEach((x) => lift.observe(x.parentElement)); };
  watch();
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-to]"); if (b) document.getElementById(b.dataset.to).scrollIntoView({ behavior: calm ? "auto" : "smooth" }); });
  // Calls fn with 0 at the top of a tall section and 1 at its end.
  const track = (el, fn) => { let on = false, q = 0; const run = () => { q = 0; fn(Math.max(0, Math.min(1, -el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight)))); }; const ask = () => { if (on && !q) q = requestAnimationFrame(run); }; new IntersectionObserver(([e]) => { on = e.isIntersecting; run(); }).observe(el); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); run(); };
  const press = (group, b) => group.querySelectorAll("[aria-pressed]").forEach((x) => x.setAttribute("aria-pressed", x === b));
  // The next seven days, so a sample never shows an old date.
  const days = (n = 7, from = 0) => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + from); return { d, short: d.toLocaleDateString("en-IN", { weekday: "short" }), num: d.getDate(), long: d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) }; });
  return { calm, watch, track, press, days };
})();
