// Inner pages: hero scenes replay while in view, campaign clips play on demand, photo comparison slider.
(() => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-scene]").forEach((scene) => {
    if (calm) return;
    let timer = 0;
    const play = () => { scene.classList.remove("is-ready"); void scene.offsetWidth; scene.classList.add("is-ready"); };
    new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (!entry.isIntersecting) return;
      play();
      timer = window.setInterval(() => { if (!scene.matches(":hover")) play(); }, 6500);
    }, { threshold: 0.3 }).observe(scene);
  });
  document.querySelectorAll(".in-steps").forEach((steps) => {
    if (calm) return;
    steps.classList.add("is-waiting");
    new IntersectionObserver(([entry], seen) => { if (entry.isIntersecting) { steps.classList.remove("is-waiting"); seen.disconnect(); } }, { threshold: 0.3 }).observe(steps);
  });
  document.querySelectorAll(".in-compare input").forEach((range) => {
    const set = () => range.parentElement.style.setProperty("--cut", `${range.value}%`);
    range.addEventListener("input", set);
    set();
  });
  // Business films: the whole film plays in the middle, the others wait at the sides.
  const stage = document.querySelector(".kb-stage");
  if (stage) {
    const cards = [...stage.children], names = [...document.querySelectorAll(".kb-names button")], count = cards.length;
    const films = cards.map((card) => card.firstElementChild);
    const line = document.querySelector(".kb-foot p");
    let open = 0, seen = false, chosen = false, picks = 0, startX = null, swiped = false;
    const play = () => films.forEach((film, i) => { if (i === open && seen && (!calm || chosen)) film.play().catch(() => {}); else film.pause(); });
    const show = (next, picked) => {
      open = (next + count) % count;
      if (picked) chosen = true;
      picks = picked ? 1 : 0;
      cards.forEach((card, i) => {
        let d = (i - open + count) % count;
        if (d > count / 2) d -= count;
        card.dataset.d = d;
        card.tabIndex = Math.abs(d) > 2 ? -1 : 0;
      });
      names.forEach((name, i) => name.setAttribute("aria-pressed", String(i === open)));
      const row = names[open].parentElement;
      row.scrollTo({ left: names[open].offsetLeft - row.offsetLeft - (row.clientWidth - names[open].offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
      line.textContent = names[open].dataset.line;
      films[open].currentTime = 0;
      play();
    };
    names.forEach((name, i) => name.addEventListener("click", () => show(i, true)));
    cards.forEach((card, i) => card.addEventListener("click", () => {
      if (swiped) { swiped = false; return; }
      if (i !== open) show(i, true); else if (films[i].paused) { chosen = true; play(); } else films[i].pause();
    }));
    // It moves on by itself every few seconds. A film the visitor picked plays to its end first.
    films.forEach((film, i) => {
      film.addEventListener("ended", () => { if (i === open) show(open + 1); });
      film.addEventListener("timeupdate", () => { if (i === open && !picks && !film.paused && film.currentTime > 4.5) show(open + 1); });
    });
    stage.addEventListener("pointerdown", (event) => { startX = event.clientX; swiped = false; });
    window.addEventListener("pointerup", (event) => {
      if (startX === null) return;
      const move = event.clientX - startX; startX = null;
      if (Math.abs(move) > 40) { swiped = true; show(open + (move < 0 ? 1 : -1), true); setTimeout(() => { swiped = false; }, 60); }
    });
    window.addEventListener("pointercancel", () => { startX = null; });
    new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; play(); }, { threshold: 0.35 }).observe(stage);
  }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const films = document.querySelectorAll("[data-play-in-view]");
  if (films.length && !still) {
    const watch = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting && target.ended) return;
      if (isIntersecting) target.play().catch(() => {}); else target.pause();
    }), { threshold: 0.2 });
    films.forEach((film) => watch.observe(film));
  }
})();
