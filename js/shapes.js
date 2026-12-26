// Service pages: points of light form the problem, then rearrange into the fix.
(() => {
  const PAIRS = {
    test: ["M32 36a18 18 0 1 1 27 15c-6 4-9 7-9 14 M50 83v.1", "M12 50a38 38 0 1 0 76 0a38 38 0 1 0-76 0 M32 51l13 13 24-27"],
    agents: ["M14 22h20M60 16h24M26 44h18M64 46h22M12 68h22M50 74h16M76 84h12M34 90h14", "M50 14a36 36 0 0 1 36 36 M74 41l12 11 10-12 M50 86a36 36 0 0 1-36-36 M26 59L14 48 4 60 M37 51l9 9 18-20"],
    cost: ["M16 88V68M39 88V54M62 88V34M85 88V12", "M16 88V26M39 88V46M62 88V60M85 88V70"],
    safe: ["M22 48h56v40H22z M33 48V28a17 17 0 0 1 33-6 M50 63v10", "M22 48h56v40H22z M33 48V31a17 17 0 0 1 34 0v17 M50 63v10"],
    run: ["M4 50h20l6-5 M40 76l5-24 M54 44l4-28 M70 60l5-9h20", "M4 52h23l9-32 17 62 12-36 5 6h26"],
    web: ["M14 42a28 28 0 1 0 56 0a28 28 0 1 0-56 0 M63 63l25 25", "M50 94C29 69 20 55 20 39a30 30 0 0 1 60 0c0 16-9 30-30 55z M39 39a11 11 0 1 0 22 0a11 11 0 1 0-22 0"],
    lead: ["M10 18h80v52H44L26 88V70H10z M31 44v.1 M50 44v.1 M69 44v.1", "M10 18h80v52H44L26 88V70H10z M34 45l12 11 22-24"],
    trust: ["M22 10h38l20 20v60H22z M36 44h28 M36 58h28 M36 72h14", "M50 8l36 13v26c0 22-14 37-36 45C28 84 14 69 14 47V21z M33 49l13 13 23-26"],
    all: ["M10 22a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M70 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M6 80a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M66 88a10 10 0 1 0 20 0a10 10 0 1 0-20 0", "M16 50a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M64 50a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M40 26a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M40 74a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M34 42l8-8 M58 34l8 8 M66 58l-8 8 M42 66l-8-8"],
    grow: ["M8 62h16M32 70h12M54 60h14M78 68h14", "M8 84l26-26 18 15 36-47 M66 24h23v23"],
  };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
  const sample = (path, count) => {
    const c = document.createElement("canvas"); c.width = c.height = 220;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.scale(2, 2); x.translate(5, 5); x.lineWidth = 9; x.lineCap = x.lineJoin = "round"; x.stroke(new Path2D(path));
    const data = x.getImageData(0, 0, 220, 220).data, found = [];
    for (let i = 0; i < 48400; i += 1) if (data[i * 4 + 3] > 120) found.push([(i % 220) / 220 - 0.5, Math.floor(i / 220) / 220 - 0.5]);
    // Shuffle, then keep points a small distance apart so the shape looks even.
    let seed = 7; const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = found.length - 1; i > 0; i -= 1) { const k = Math.floor(random() * (i + 1)); [found[i], found[k]] = [found[k], found[i]]; }
    const gap = Math.sqrt(found.length / count) * 0.72 / 220, kept = [];
    for (const p of found) { if (kept.length === count) break; if (!kept.some((q) => Math.abs(q[0] - p[0]) < gap && Math.abs(q[1] - p[1]) < gap)) kept.push(p); }
    return Array.from({ length: count }, (_, i) => kept[i % kept.length]);
  };
  document.querySelectorAll("canvas[data-shape]").forEach((canvas) => {
    const pair = PAIRS[canvas.dataset.shape];
    if (!pair) return;
    const ctx = canvas.getContext("2d"), total = window.innerWidth < 700 ? 650 : 1000;
    const from = sample(pair[0], total), to = sample(pair[1], total);
    const dots = from.map((_, i) => ({ seed: (i * 0.754877) % 1, angle: i * 2.399963, px: 0, py: 0 }));
    let size = 0, visible = false, clock = 0, before = 0, mouse = null;
    const fit = () => { const r = Math.min(2, window.devicePixelRatio || 1); size = canvas.clientWidth; canvas.width = canvas.height = Math.round(size * r); ctx.setTransform(r, 0, 0, r, 0, 0); };
    const draw = (time) => {
      // gather 0-1.3s, hold the problem, turn into the fix at 2.4s, hold, let go at 7.4s
      const t = time % 8600;
      ctx.clearRect(0, 0, size, size);
      dots.forEach((dot, i) => {
        const late = dot.seed * 600;
        const gather = ease((t - late) / 900) * (1 - ease((t - 7300 - late) / 700));
        const fix = ease((t - 2400 - late) / 1000);
        const swirl = Math.sin(fix * Math.PI) * 0.16, loose = (1 - gather) * (0.16 + dot.seed * 0.22);
        const x = from[i][0] + (to[i][0] - from[i][0]) * fix + Math.cos(dot.angle + fix * 3) * (swirl * dot.seed + loose) + Math.sin(time * 0.0012 + dot.angle) * 0.004;
        const y = from[i][1] + (to[i][1] - from[i][1]) * fix + Math.sin(dot.angle + fix * 3) * (swirl * dot.seed + loose) + Math.cos(time * 0.001 + dot.angle) * 0.004;
        let X = size * (0.5 + x * 0.86), Y = size * (0.5 + y * 0.86), wantX = 0, wantY = 0;
        if (mouse) { const dx = X - mouse[0], dy = Y - mouse[1], d = Math.hypot(dx, dy) || 1, near = size * 0.17; if (d < near) { wantX = (dx / d) * (near - d) * 0.7; wantY = (dy / d) * (near - d) * 0.7; } }
        dot.px += (wantX - dot.px) * 0.14; dot.py += (wantY - dot.py) * 0.14;
        const mix = (a, b) => Math.round(a + (b - a) * fix);
        ctx.fillStyle = `rgba(${mix(255, 77)},${mix(143, 238)},${mix(112, 213)},${(0.3 + 0.65 * dot.seed) * (0.12 + 0.88 * gather)})`;
        ctx.beginPath(); ctx.arc(X + dot.px, Y + dot.py, (1 + dot.seed * 1.5) * Math.max(0.75, size / 420), 0, 6.2832); ctx.fill();
      });
    };
    const frame = (now) => { if (!visible) return; clock += Math.min(50, Math.max(0, now - before)); before = now; draw(clock); requestAnimationFrame(frame); };
    fit();
    new ResizeObserver(() => { fit(); draw(calm ? 5000 : clock); }).observe(canvas);
    if (calm) { draw(5000); return; }
    canvas.addEventListener("pointermove", (event) => { const box = canvas.getBoundingClientRect(); mouse = [event.clientX - box.left, event.clientY - box.top]; });
    canvas.addEventListener("pointerleave", () => { mouse = null; });
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return;
      visible = entry.isIntersecting;
      if (visible) { before = performance.now(); requestAnimationFrame(frame); }
    }, { threshold: 0.15 }).observe(canvas);
  });
  if (calm) return;

  // The big statement lights up word by word as it is scrolled through.
  document.querySelectorAll(".in-say h2").forEach((title) => {
    const words = title.textContent.trim().split(/\s+/);
    title.setAttribute("aria-label", words.join(" "));
    title.innerHTML = words.map(() => '<span aria-hidden="true"></span>').join(" ");
    const spans = [...title.children];
    spans.forEach((span, i) => { span.textContent = words[i]; });
    let ticking = false;
    const paint = () => {
      ticking = false;
      const box = title.getBoundingClientRect();
      const done = (window.innerHeight * 0.92 - box.top) / (window.innerHeight * 0.42);
      spans.forEach((span, i) => { span.style.opacity = String(0.18 + 0.82 * ease(done * (spans.length + 1) - i)); });
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener("resize", paint);
    paint();
  });
  // Problem rows: the calm claim is crossed out, then the truth slides in.
  document.querySelectorAll(".in-gap li").forEach((row) => {
    if (row.getBoundingClientRect().top < window.innerHeight) return;
    row.classList.add("is-waiting");
    new IntersectionObserver(([entry], seen) => { if (entry.isIntersecting) { row.classList.remove("is-waiting"); seen.disconnect(); } }, { rootMargin: "0px 0px -14% 0px" }).observe(row);
  });
})();
