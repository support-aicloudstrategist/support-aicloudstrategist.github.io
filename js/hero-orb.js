// Home hero: a live AI made of points. A fault breaks out, a check passes over it, the surface heals.
(() => {
  const root = document.querySelector("[data-orb]");
  if (!root) return;
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const notes = Array.from(root.querySelectorAll("li"));
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FAULTS = [[-0.42, -0.36, 0.83], [0.5, -0.04, 0.86], [-0.16, 0.44, 0.88]];
  const CYCLE = 4400;
  const total = window.innerWidth < 700 ? 1500 : 2700;
  const points = Array.from({ length: total }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / total;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    return [Math.cos(a) * r, y, Math.sin(a) * r, (i * 0.618034) % 1];
  });
  const ease = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
  let size = 0, visible = true, clock = 0, before = 0, shown = "";
  const fit = () => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    size = canvas.clientWidth;
    canvas.width = canvas.height = Math.round(size * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const draw = (time) => {
    const index = Math.floor(time / CYCLE) % 3;
    const t = time % CYCLE;
    const fault = FAULTS[index];
    const grow = ease((t - 200) / 900);
    const scan = -1.25 + 2.5 * ease((t - 1900) / 1300);
    const scanning = t > 1900 && t < 3200;
    const state = index + (t > 2750 ? "fixed" : t > 350 ? "broken" : "");
    if (state !== shown) {
      shown = state;
      notes.forEach((note, i) => { note.className = i === index ? (t > 2750 ? "is-fixed" : t > 350 ? "is-broken" : "") : ""; });
    }
    ctx.clearRect(0, 0, size, size);
    const half = size / 2, radius = size * 0.36, turn = time * 0.00022, cos = Math.cos(turn), sin = Math.sin(turn);
    for (const [px, py, pz, seed] of points) {
      const x = px * cos + pz * sin, z = pz * cos - px * sin, y = py;
      const near = ease((x * fault[0] + y * fault[1] + z * fault[2] - 0.76) / 0.2);
      const hurt = y < scan ? 0 : near * grow;
      const flash = scanning ? Math.max(0, 1 - Math.abs(y - scan) * 9) : 0;
      const push = 1 + hurt * (0.08 + 0.42 * seed * (0.6 + 0.4 * Math.sin(time * 0.006 + seed * 40)));
      const depth = (z + 1) / 2, lens = push * (0.86 + 0.2 * depth);
      const mix = (a, b) => Math.round(a + (b - a) * hurt);
      const g = 150 + 88 * depth;
      ctx.fillStyle = `rgba(${mix(60 + 40 * flash, 255)},${mix(g, 140)},${mix(225, 104)},${Math.min(1, 0.12 + 0.8 * depth * depth + flash * 0.5 + hurt * 0.3)})`;
      const dot = (0.9 + 1.7 * depth + flash * 1.2 + hurt * 0.9) * (size / 560);
      ctx.beginPath();
      ctx.arc(half + x * radius * lens, half + y * radius * lens, dot, 0, 6.2832);
      ctx.fill();
    }
    if (scanning && Math.abs(scan) < 1.08) {
      const wide = radius * (0.24 + 1.02 * Math.sqrt(Math.max(0, 1 - scan * scan)));
      ctx.strokeStyle = "rgba(150,255,236,.95)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(half, half + scan * radius, wide, wide * 0.15, 0, 0, 6.2832);
      ctx.stroke();
    }
  };
  const frame = (now) => {
    if (!visible) return;
    clock += Math.min(50, Math.max(0, now - before));
    before = now;
    draw(clock);
    requestAnimationFrame(frame);
  };
  fit();
  new ResizeObserver(() => { fit(); draw(calm ? 1500 : clock); }).observe(canvas);
  if (calm) return draw(1500);
  before = performance.now();
  requestAnimationFrame(frame);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === visible) return;
    visible = entry.isIntersecting;
    if (visible) { before = performance.now(); requestAnimationFrame(frame); }
  }).observe(canvas);
})();
