/* ---------- uvezani rad na naslovnoj ---------- */
const stage = $("#stage"), book = $("#book"), cover = $("#cover");
const temaHero = $("#tema-hero"), naslov = $("#c-title");
$("#c-year").textContent = new Date().getFullYear() + ".";
let usluga = "Diplomski i završni radovi";

function otisni() {
  const t = temaHero.value.trim();
  naslov.textContent = t || "Tema vašeg rada";
  naslov.style.fontSize = t.length > 60 ? "5.2cqw" : "";
  naslov.classList.remove("stamp"); void naslov.offsetWidth; naslov.classList.add("stamp");
  zatvori();
}
temaHero.addEventListener("input", () => { otisni(); $("#f-tema").value = temaHero.value; });
$$(".chips button").forEach(b => b.onclick = () => {
  $$(".chips button").forEach(x => x.setAttribute("aria-checked", x === b));
  $("#c-kind").textContent = b.dataset.vrsta;
  usluga = b.dataset.usluga;
  odaberiUslugu(usluga);
  otisni();
});

function zatvori() {
  book.classList.remove("open");
  cover.setAttribute("aria-pressed", "false");
  cover.setAttribute("aria-label", "Otvorite korice");
  $("#stage-hint").textContent = "Dodirnite korice da otvorite rad";
  book.style.removeProperty("--ry");
}
cover.onclick = () => {
  if (cover.getAttribute("aria-pressed") === "true") return zatvori();
  book.classList.add("open");
  cover.setAttribute("aria-pressed", "true");
  cover.setAttribute("aria-label", "Zatvorite korice");
  $("#stage-hint").textContent = "Dodirnite ponovo da zatvorite";
  book.style.setProperty("--ry", "-6deg");
};
// land animacija drži transform dok traje, poslije je uklanjamo da radi naginjanje
book.addEventListener("animationend", e => { if (e.target === book) book.style.animation = "none"; });

if (!smanjenoKretanje) {
  $(".hero").addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const r = stage.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width));
    const y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height));
    if (cover.getAttribute("aria-pressed") !== "true") book.style.setProperty("--ry", (-22 + x * 20) + "deg");
    book.style.setProperty("--rx", (6 - y * 9) + "deg");
    book.style.setProperty("--sheen", (50 - x * 55) + "%");
  });
}

/* ---------- prije / poslije ---------- */
const kal = (due, ms) => `<div class="cal">${Array.from({ length: 28 }, (_, i) => {
  const d = i + 1;
  if (d === due) return `<span class="due">${d}</span>`;
  if (ms[d]) return `<span class="ms">${ms[d]}</span>`;
  return `<span class="${!Object.keys(ms).length && d < 22 ? "x" : ""}">${d}</span>`;
}).join("")}</div>`;
const sirovo = Array.from({ length: 80 }, (_, i) => `<span>${[3,5,1,4,2,"",5,4,3,"?",2,5,4][(i * 7 + (i >> 3)) % 13]}</span>`).join("");

const SITUACIJE = {
  pocetak: {
    usluga: "Prijava teme i plan istraživanja",
    text: "Od jedne rečenice do jasne strukture: cilj, istraživačka pitanja, metodologija i plan poglavlja.",
    prije: `<h4>Dokument1</h4><p class="scrawl">Uvod<br><s>U današnje vrijeme</s><br><s>Od davnina ljudi</s><br>nešto o društvenim mrežama??<br>pitati mentora</p><span class="mark">Šta je tačno cilj rada?</span>`,
    poslije: `<h4>Struktura rada</h4><ol class="outline"><li>1. Uvod<i></i>1</li><li class="sub">Cilj i istraživačka pitanja<i></i>2</li><li>2. Teorijski okvir<i></i>5</li><li>3. Metodologija<i></i>14</li><li class="sub">Uzorak i instrument<i></i>15</li><li>4. Rezultati i diskusija<i></i>21</li><li>5. Zaključak<i></i>34</li></ol>`
  },
  korekcije: {
    usluga: "Korekcije prema komentarima mentora",
    text: "Prolazimo kroz svaku primjedbu mentora i rješavamo je redom, sadržajno, metodološki i tehnički.",
    prije: `<h4>Komentari mentora</h4><span class="mark">Nije povezano s ciljem!</span><br><span class="mark">Odakle ovaj podatak?</span><br><span class="mark">Metodologiju razraditi</span><br><span class="mark">Citiranje ujednačiti</span>`,
    poslije: `<h4>Lista izmjena</h4><table class="tbl"><thead><tr><th>Primjedba</th><th>Urađeno</th></tr></thead><tbody><tr><td>Veza s ciljem</td><td>Prerađen uvod u poglavlje</td></tr><tr><td>Izvor podatka</td><td>Dodana referenca</td></tr><tr><td>Metodologija</td><td>Opisani uzorak i instrument</td></tr><tr><td>Citiranje</td><td>Ujednačeno na APA 7</td></tr></tbody></table>`
  },
  literatura: {
    usluga: "Literatura i citiranje",
    text: "Pronalazimo i provjeravamo izvore, pa ih usklađujemo s APA 7, Harvard ili Vancouver stilom, odnosno fusnotama.",
    prije: `<h4>literatura (srediti)</h4><p class="scrawl">1. neki članak s interneta<br>2. www... (link ne radi)<br>3. knjiga od kolegice, plava<br>4. Wikipedia??<br>5. PDF_final_novo(2).pdf</p><span class="mark">Ovo nisu reference</span>`,
    poslije: `<h4>Literatura</h4><div class="refs"><p>Prezime, A. (2022). <i>Naslov knjige iz vaše oblasti</i>. Izdavač.</p><p>Prezime, B., i Prezime, C. (2023). Naslov naučnog članka. <i>Naziv časopisa, 12</i>(3), 45–61.</p><p>Prezime, D. (2024). <i>Naslov istraživačkog izvještaja</i>. Naziv ustanove.</p></div>`
  },
  statistika: {
    usluga: "SPSS i statistička obrada",
    text: "Obrada anketa u SPSS-u ili Excelu, testiranje hipoteza i tumačenje stvarnih rezultata, bez uljepšavanja.",
    prije: `<h4>anketa_odgovori.xlsx</h4><div class="raw">${sirovo}</div><p><span class="mark">I šta sad s ovim?</span></p>`,
    poslije: `<h4>Koliko često učite?</h4><div class="bars"><i style="--h:30%" data-v="18 %"></i><i style="--h:62%" data-v="37 %"></i><i style="--h:48%" data-v="29 %"></i><i style="--h:27%" data-v="16 %"></i></div><div class="bar-labels"><span>Svaki dan</span><span>Sedmično</span><span>Pred ispit</span><span>Rijetko</span></div>`
  },
  rok: {
    usluga: "Diplomski i završni radovi",
    text: "Rok dijelimo na manje, jasne etape, da u svakom trenutku znate šta je sljedeće.",
    prije: `<h4>Predaja je 26.</h4>${kal(26, {})}<p><span class="mark">Još nisam ni počeo/la</span></p>`,
    poslije: `<h4>Isti mjesec, s planom</h4>${kal(26, { 3: "Plan", 8: "Izvori", 15: "Nacrt", 22: "Provjera" })}`
  }
};

const compare = $("#compare"), cut = $("#cut");
const postaviRez = v => compare.style.setProperty("--cut", v + "%");
cut.addEventListener("input", () => { postaviRez(cut.value); dirnut = true; });
let dirnut = false, deskUsluga;

function situacija(kljuc) {
  const s = SITUACIJE[kljuc];
  $("#before").innerHTML = s.prije + `<span class="tag">Prije</span>`;
  $("#after").innerHTML = s.poslije + `<span class="tag">Poslije</span>`;
  $("#after").classList.toggle("slide-good", !!s.slajd);
  $("#desk-text").textContent = s.text;
  deskUsluga = s.usluga;
  cut.value = 42; postaviRez(42);
}
$$(".notes button").forEach(b => b.onclick = () => {
  $$(".notes button").forEach(x => x.setAttribute("aria-selected", x === b));
  situacija(b.dataset.s);
});
situacija("pocetak");
$("#desk-cta").onclick = () => odaberiUslugu(deskUsluga);

// jedan pokazni potez klizača kada sekcija prvi put dođe na ekran
if (!smanjenoKretanje) {
  new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting) return;
    o.disconnect();
    const t0 = performance.now();
    (function korak(t) {
      const p = Math.min(1, (t - t0) / 1800);
      if (dirnut) return;
      const v = 42 + Math.sin(p * Math.PI * 2) * 30;
      cut.value = v; postaviRez(v);
      if (p < 1) requestAnimationFrame(korak);
    })(t0);
  }, { threshold: .7 }).observe(compare);
}

/* ---------- portfolio: ogledni prikazi, jasno označeni kao demonstracija ---------- */
const PF = {
  radovi: [
    ["Naslovna", `<div class="pf-naslovna"><small>Ogledna ustanova · Odsjek za društvene nauke</small><h4>Navike učenja studenata prve godine</h4><p>Diplomski rad</p><span>Mentor: ime i prezime mentora<br>Student: ime i prezime</span></div>`],
    ["Sadržaj", `<h4>Sadržaj</h4><ol class="outline"><li>1. Uvod<i></i>1</li><li class="sub">Cilj i istraživačka pitanja<i></i>2</li><li>2. Teorijski okvir<i></i>5</li><li>3. Metodologija<i></i>14</li><li>4. Rezultati i diskusija<i></i>21</li><li>5. Zaključak<i></i>34</li><li>Literatura<i></i>38</li></ol>`],
    ["Poglavlje", `<h4>3.2 Uzorak i instrument</h4><div class="pf-tekst"><i></i><i></i><i></i><i style="width:62%"></i></div><p class="pf-cit">Prema autoru (Hodžić, 2021), uzorak mora odgovarati cilju istraživanja.</p><div class="pf-tekst"><i></i><i></i><i style="width:48%"></i></div><p class="pf-nap">Tabela 2. Struktura uzorka prema godini studija</p>`]
  ],
  prezentacije: [
    ["Naslov", `<div class="pf-slajd"><small>Odbrana diplomskog rada</small><h4>Navike učenja studenata prve godine</h4><span>Ogledna prezentacija</span></div>`],
    ["Metodologija", `<div class="pf-slajd"><small>02 / Metodologija</small><ul><li>Anketa, 120 ispitanika</li><li>Obrada u SPSS-u</li><li>Testiranje tri hipoteze</li></ul></div>`],
    ["Nalaz", `<div class="pf-slajd"><small>03 / Glavni nalaz</small><b class="pf-broj">65%</b><span>ispitanika uči neposredno pred ispit</span></div>`]
  ],
  statistika: [
    ["Tabela", `<h4>Tabela 3. Deskriptivna statistika</h4><table class="tbl"><thead><tr><th>Varijabla</th><th>N</th><th>M</th><th>SD</th></tr></thead><tbody><tr><td>Sati učenja sedmično</td><td>120</td><td>9,4</td><td>3,1</td></tr><tr><td>Zadovoljstvo studijem</td><td>120</td><td>3,8</td><td>0,9</td></tr><tr><td>Prosječna ocjena</td><td>120</td><td>7,6</td><td>1,2</td></tr></tbody></table>`],
    ["Grafikon", `<h4>Koliko često učite?</h4><div class="bars"><i style="--h:30%" data-v="18 %"></i><i style="--h:62%" data-v="37 %"></i><i style="--h:48%" data-v="29 %"></i><i style="--h:27%" data-v="16 %"></i></div><div class="bar-labels"><span>Svaki dan</span><span>Sedmično</span><span>Pred ispit</span><span>Rijetko</span></div>`],
    ["Tumačenje", `<h4>Tumačenje rezultata</h4><p class="pf-cit">Utvrđena je umjerena pozitivna povezanost između sati učenja i prosječne ocjene (r = ,41; p &lt; ,01). Povezanost ne znači uzročnost.</p><p class="pf-nap">Ogledni podaci, izmišljeni za prikaz.</p>`]
  ]
};
$$(".pf[data-pf]").forEach(el => {
  const v = PF[el.dataset.pf], tile = $(".pf-tile", el), ctl = $(".pf-ctl", el);
  if (el.dataset.pf === "redaktura") {
    tile.className = "pf-tile compare pf-compare";
    tile.style.setProperty("--cut", "50%");
    tile.innerHTML = `
      <div class="sheet after"><h4>Rezultati</h4><p class="pf-red">Od 120 ispitanika, njih 78 (65 %) navelo je da uči neposredno pred ispit. Preostalih 42 ispitanika (35 %) uči kontinuirano, što je u skladu s ranijim nalazima (Hodžić, 2021).</p><span class="tag">Poslije</span></div>
      <div class="sheet before" aria-hidden="true"><h4>Rezultati</h4><p class="pf-red">Od 120 ispitanika, <s>njih 78 je</s> 65% navelo da uči <s>onako</s> neposredno pred ispit. Preostalih <s>52</s> studenta uči kontinuirano <s>kao što su rekli i neki autori</s>.</p><span class="tag">Prije</span></div>
      <div class="cut" aria-hidden="true"><span></span></div>
      <input type="range" min="0" max="100" value="50" aria-label="Pomjerite liniju između teksta prije i poslije redakture">`;
    const r = $("input", tile);
    r.addEventListener("input", () => tile.style.setProperty("--cut", r.value + "%"));
    return;
  }
  const pokazi = i => {
    tile.innerHTML = `<div class="sheet pf-list ${el.dataset.pf === "prezentacije" ? "slide-good" : ""}">${v[i][1]}</div>`;
    $$("button", ctl).forEach((b, j) => b.setAttribute("aria-selected", j === i));
  };
  ctl.innerHTML = v.map(([ime], i) => `<button type="button" role="tab" aria-selected="false" data-i="${i}">${ime}</button>`).join("");
  ctl.addEventListener("click", e => { const b = e.target.closest("button"); if (b) pokazi(+b.dataset.i); });
  pokazi(0);
});

/* ---------- iskustva klijenata ----------
   Sekcija ostaje sakrivena dok vlasnik ne dostavi stvarne poruke uz saglasnost.
   Dodajte ih ovdje: { tekst: "…", potpis: "Student, Mostar" }  */
const RECENZIJE = [];
if (RECENZIJE.length) {
  $("#recenzije").innerHTML = RECENZIJE.map(r => `<li><blockquote>${esc(r.tekst)}</blockquote><cite>${esc(r.potpis)}</cite></li>`).join("");
  $("#iskustva").hidden = false;
}
