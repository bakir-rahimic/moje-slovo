/* Slova: priča na skrol, naslovna i slova koja lete na korice */
(() => {
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const mirno = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SLOVA = "abcčćdđefghijklmnoprsštuvzžAMOSVR";
const slovo = () => SLOVA[Math.random() * SLOVA.length | 0];
const rnd = (a, b) => a + Math.random() * (b - a);

/* sličice slova se crtaju jednom, pa se samo kopiraju */
const kes = new Map();
function sprite(ch, boja) {
  const k = ch + boja;
  if (!kes.has(k)) {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d");
    x.font = "700 46px 'Cormorant Garamond', Georgia, serif";
    x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = boja;
    x.fillText(ch, 32, 34);
    kes.set(k, c);
  }
  return kes.get(k);
}
const ZLATNA = "#C9A55C", KREM = "#F5F1E8";
document.fonts.ready.then(() => kes.clear());

function platno(canvas) {
  const x = canvas.getContext("2d");
  const o = { x, w: 0, h: 0, mis: { x: -999, y: -999 } };
  o.mjeri = () => {
    const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    o.w = r.width; o.h = r.height;
    canvas.width = r.width * d; canvas.height = r.height * d;
    x.setTransform(d, 0, 0, d, 0, 0);
  };
  const host = canvas.parentElement;
  host.addEventListener("pointermove", e => {
    const r = canvas.getBoundingClientRect();
    o.mis.x = e.clientX - r.left; o.mis.y = e.clientY - r.top;
  });
  host.addEventListener("pointerleave", () => { o.mis.x = o.mis.y = -999; });
  return o;
}
/* petlja koja radi samo dok je element na ekranu */
function petlja(el, crtaj) {
  let radi = false, id;
  const korak = t => { crtaj(t); if (radi) id = requestAnimationFrame(korak); };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(id);
    radi = e.isIntersecting && !mirno;
    if (e.isIntersecting) id = requestAnimationFrame(korak);
  }).observe(el);
}
function odgurni(p, mis, radijus, snaga) {
  const dx = p.x - mis.x, dy = p.y - mis.y, d = Math.hypot(dx, dy);
  if (d < radijus && d > .1) {
    const f = (1 - d / radijus) * snaga;
    p.x += dx / d * f; p.y += dy / d * f;
  }
}

/* ---------- 1. naslovna: slova lebde i bježe od miša ---------- */
const heroC = $("#slova-hero");
if (heroC && !mirno) {
  const P = platno(heroC);
  let c = [];
  const postavi = () => {
    P.mjeri();
    c = Array.from({ length: P.w < 700 ? 36 : 90 }, () => ({
      x: rnd(0, P.w), y: rnd(0, P.h), vx: rnd(-.12, .12), vy: rnd(-.28, -.06),
      s: rnd(14, 42), a: rnd(.06, .26), r: rnd(-.6, .6), ch: slovo()
    }));
  };
  postavi(); addEventListener("resize", postavi);
  petlja(heroC, () => {
    const x = P.x; x.clearRect(0, 0, P.w, P.h);
    for (const p of c) {
      p.x += p.vx; p.y += p.vy; p.r += p.vx * .01;
      odgurni(p, P.mis, 150, 7);
      if (p.y < -40) { p.y = P.h + 30; p.x = rnd(0, P.w); }
      if (p.x < -40) p.x = P.w + 30; if (p.x > P.w + 40) p.x = -30;
      x.save(); x.globalAlpha = p.a; x.translate(p.x, p.y); x.rotate(p.r);
      x.drawImage(sprite(p.ch, ZLATNA), -p.s / 2, -p.s / 2, p.s, p.s);
      x.restore();
    }
  });
}

/* ---------- 2. otkucano slovo leti na korice ---------- */
const polje = $("#tema-hero"), korice = $("#c-title");
if (polje && !mirno) {
  const mjerac = document.createElement("canvas").getContext("2d");
  let duzina = 0;
  polje.addEventListener("input", () => {
    const v = polje.value, novo = v.length > duzina;
    duzina = v.length;
    const ch = v[(polje.selectionStart || v.length) - 1];
    if (!novo || !ch || ch === " ") return;
    const a = polje.getBoundingClientRect(), b = korice.getBoundingClientRect();
    mjerac.font = getComputedStyle(polje).font;
    const x0 = a.left + Math.min(a.width - 10, mjerac.measureText(v.slice(0, polje.selectionStart)).width);
    const y0 = a.top + 4;
    const x1 = b.left + b.width * rnd(.2, .8), y1 = b.top + b.height / 2 - 14;
    const s = document.createElement("span");
    s.className = "leti"; s.textContent = ch; s.setAttribute("aria-hidden", "true");
    document.body.append(s);
    s.animate([
      { transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 1 },
      { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - rnd(50, 140)}px) scale(2.1) rotate(${rnd(-40, 40)}deg)`, opacity: 1, offset: .5 },
      { transform: `translate(${x1}px,${y1}px) scale(.7)`, opacity: 0 }
    ], { duration: 750, easing: "cubic-bezier(.3,.1,.3,1)" }).onfinish = () => s.remove();
  });
}

/* ---------- 3. priča: od ideje do odbrane ---------- */
const prica = $("#saradnja");
if (prica) {
  const cv = $("#slova-prica"), P = platno(cv);
  const koraci = $$(".prica-korak", prica), traka = $$(".prica-traka i", prica);
  const V = 420; // radna površina za oblike

  const OBLICI = [
    g => { // upitnik: ideja koja još nema oblik
      g.font = "700 440px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("?", V / 2, V / 2 + 20);
    },
    g => { // sadržaj rada
      g.fillRect(40, 30, 190, 34);
      [[40, 250], [80, 190], [80, 220], [40, 270], [80, 170], [40, 230]].forEach(([x, w], i) => {
        const y = 100 + i * 52;
        g.fillRect(x, y, w, 20);
        for (let d = x + w + 14; d < 340; d += 18) g.fillRect(d, y + 12, 6, 6);
        g.fillRect(355, y, 26, 20);
      });
    },
    g => { // otvorena knjiga
      g.lineWidth = 17; g.lineJoin = "round";
      for (const s of [1, -1]) {
        const X = v => V / 2 + s * v;
        g.beginPath();
        g.moveTo(X(0), 110); g.bezierCurveTo(X(50), 60, X(130), 55, X(195), 85);
        g.lineTo(X(195), 335); g.bezierCurveTo(X(130), 305, X(50), 310, X(0), 360);
        g.closePath(); g.stroke();
        g.lineWidth = 11;
        for (let y = 145; y <= 275; y += 43) {
          g.beginPath(); g.moveTo(X(32), y + 8); g.bezierCurveTo(X(70), y - 18, X(120), y - 20, X(160), y - 6); g.stroke();
        }
        g.lineWidth = 17;
      }
    },
    g => { // kapa za promociju
      const put = t => { g.beginPath(); t.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
      put([[210, 60], [415, 150], [210, 240], [5, 150]]);
      g.beginPath(); g.moveTo(100, 220); g.lineTo(210, 268); g.lineTo(320, 220);
      g.lineTo(320, 310); g.bezierCurveTo(270, 365, 150, 365, 100, 310); g.closePath(); g.fill();
      g.lineWidth = 11; g.beginPath(); g.moveTo(210, 150); g.lineTo(374, 180); g.lineTo(374, 300); g.stroke();
      put([[360, 295], [388, 295], [402, 365], [346, 365]]);
    }
  ];

  function tacke(crtez, n) {
    const c = document.createElement("canvas"); c.width = c.height = V;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.fillStyle = g.strokeStyle = "#000"; crtez(g);
    const d = g.getImageData(0, 0, V, V).data, sve = [];
    for (let y = 0; y < V; y += 4) for (let x = 0; x < V; x += 4)
      if (d[(y * V + x) * 4 + 3] > 120) sve.push([x, y]);
    // ravnomjerno raspoređene, pa promiješane
    const out = Array.from({ length: n }, (_, i) => sve[Math.floor(i * sve.length / n)]);
    for (let i = out.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  let c = [], kut = { x: 0, y: 0, s: 1 }, napredak = 0, aktivan = -1;
  function postavi() {
    P.mjeri();
    const uzak = P.w < 900;
    const strana = uzak ? Math.min(P.w * .86, P.h * .46) : Math.min(P.w * .46, P.h * .74);
    kut = {
      s: strana / V,
      x: uzak ? (P.w - strana) / 2 : P.w * .72 - strana / 2,
      y: uzak ? 96 + (P.h * .46 - strana) / 2 : (P.h - strana) / 2 + 20
    };
    const n = uzak ? 520 : 950;
    const mete = OBLICI.map(o => tacke(o, n));
    c = Array.from({ length: n }, (_, i) => ({
      x: rnd(0, P.w), y: rnd(0, P.h), m: mete.map(m => m[i]), ch: slovo(),
      v: rnd(13, 22) * (uzak ? .75 : 1), f: rnd(0, 6.28), b: Math.random() < .28 ? KREM : ZLATNA
    }));
  }

  const glatko = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function crtaj(t = 0, odmah = mirno) {
    const r = prica.getBoundingClientRect();
    napredak = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    const faza = napredak * 3, i = Math.min(2, faza | 0), m = glatko((faza - i - .22) / .56);
    const koji = Math.round(i + m);
    if (koji !== aktivan) {
      aktivan = koji;
      koraci.forEach((k, j) => k.classList.toggle("on", j === koji));
    }
    traka.forEach((el, j) => el.style.setProperty("--p", Math.max(0, Math.min(1, napredak * 4 - j))));

    const x = P.x; x.clearRect(0, 0, P.w, P.h);
    const raspad = Math.sin(m * Math.PI); // slova se razlete između dva oblika
    for (const p of c) {
      const a = p.m[i], b = p.m[i + 1];
      const tx = kut.x + (a[0] + (b[0] - a[0]) * m) * kut.s + Math.cos(p.f * 7) * raspad * 130 + Math.sin(t / 900 + p.f) * 2;
      const ty = kut.y + (a[1] + (b[1] - a[1]) * m) * kut.s + Math.sin(p.f * 5) * raspad * 130 + Math.cos(t / 1100 + p.f) * 2;
      if (odmah) { p.x = tx; p.y = ty; }
      else { p.x += (tx - p.x) * .09; p.y += (ty - p.y) * .09; odgurni(p, P.mis, 90, 9); }
      x.drawImage(sprite(p.ch, p.b), p.x - p.v / 2, p.y - p.v / 2, p.v, p.v);
    }
  }

  postavi();
  document.fonts.ready.then(() => crtaj(0, true));
  let sirina = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === sirina && innerWidth < 900) return; // traka preglednika na mobitelu
    sirina = innerWidth; postavi(); crtaj(0, true);
  });
  petlja(prica, crtaj);
  if (mirno) addEventListener("scroll", () => crtaj(0, true), { passive: true });
}
})();
