/* Studentski kutak: igra, kalkulator rokova, generator referenci, pečat i probna odbrana */
/* ---------- igra: pet grešaka ---------- */
const RECENICE = [
  ["Cilj ovog istraživanja bio je ispitati navike učenja studenata prve godine."],
  ["U tu svrhu provedena je anketa među 120 studenata."],
  ["Svi znaju da studenti danas uče sve manje.", "Tvrdnja bez izvora. „Svi znaju” nije dokaz: potrebna je referenca ili podatak."],
  ["Rezultati su prikazani u tabeli 1."],
  ["Ispitanici su, onako, uglavnom učili noć prije ispita.", "Razgovorni stil. U akademskom tekstu nema mjesta za „onako” i slične poštapalice."],
  ["Do sličnih nalaza došli su i drugi autori (Amra Hodžić, knjiga iz 2021).", "Neispravan citat. U APA stilu piše se (Hodžić, 2021), a puni podaci idu u popis literature."],
  ["Od 120 ispitanika, njih 78 (65 %) navelo je da uči neposredno pred ispit."],
  ["Preostalih 52 studenta (35 %) uči kontinuirano.", "Računica ne štima: 120 − 78 = 42, a ne 52. Komisija ovo primijeti prva."],
  ["Time je jednom zauvijek dokazano da studenti ne znaju učiti.", "Pretjeran zaključak. Anketa na jednom uzorku ne može ništa dokazati „zauvijek” ni za sve studente."],
  ["Nalaze treba tumačiti uz ograničenje da je uzorak s jednog fakulteta."]
];
const paper = $("#paper-text"), verdict = $("#verdict"), dots = $$("#dots i");
let nadjeno = 0;
paper.innerHTML = RECENICE.map((r, i) => `<span class="sent" role="button" tabindex="0" data-i="${i}">${r[0]}</span>`).join(" ");

function pogodak(el) {
  if (el.classList.contains("hit")) return;
  el.classList.add("hit"); el.classList.remove("ok");
  dots[nadjeno].classList.add("on");
  nadjeno++;
  el.insertAdjacentHTML("beforeend", `<sup>${nadjeno}</sup>`);
  $("#score-text").textContent = `Pronađeno ${nadjeno} od 5`;
}
function provjeri(el) {
  const objasnjenje = RECENICE[el.dataset.i][1];
  if (!objasnjenje) {
    el.classList.add("ok");
    verdict.textContent = "Ova rečenica je u redu. Tražite dalje.";
    return;
  }
  pogodak(el);
  verdict.textContent = objasnjenje + (nadjeno === 5 ? " Pronašli ste svih pet!" : "");
}
paper.addEventListener("click", e => { const s = e.target.closest(".sent"); if (s) provjeri(s); });
paper.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches(".sent")) { e.preventDefault(); provjeri(e.target); }
});
$("#reveal").onclick = () => {
  if (nadjeno === 5) {
    nadjeno = 0;
    dots.forEach(d => d.classList.remove("on"));
    $$(".sent", paper).forEach(s => { s.classList.remove("hit", "ok"); $("sup", s)?.remove(); });
    $("#score-text").textContent = "Pronađeno 0 od 5";
    verdict.textContent = "Krenite od prve rečenice. Mentor bi to isto uradio.";
    $("#reveal").textContent = "Pokažite sve greške";
    return;
  }
  $$(".sent", paper).forEach(s => RECENICE[s.dataset.i][1] && pogodak(s));
  verdict.textContent = "Označene su sve. Dodirnite bilo koju da vidite zašto je greška.";
};
new MutationObserver(() => { $("#reveal").textContent = nadjeno === 5 ? "Igrajte ponovo" : "Pokažite sve greške"; })
  .observe($("#dots"), { subtree: true, attributes: true });
/* ---------- planer roka ---------- */
const rokPlan = $("#rok-plan");
rokPlan.min = lokalniISO(danas);
rokPlan.value = lokalniISO(plusDana(30));

function planiraj() {
  const vremena = $$("#steps time"), izlaz = $("#days");
  const dana = Math.round((new Date(rokPlan.value + "T12:00") - danas) / 864e5);
  if (!rokPlan.value || dana < 1) {
    izlaz.textContent = "Odaberite datum nakon današnjeg.";
    vremena.forEach(t => t.textContent = "");
    return;
  }
  const mn = dana % 10 === 1 && dana % 100 !== 11 ? "dan" : "dana";
  izlaz.textContent = `${dana} ${mn} do predaje.` + (dana < 7 ? " Javite se odmah." : "");
  const d = u => datum(plusDana(Math.round(dana * u)));
  [ "Danas", dana < 4 ? "Odmah po pregledu" : `Do ${d(.08)}`, `Do ${d(.75)}`, `Do ${d(.92)}` ]
    .forEach((t, i) => vremena[i].textContent = t);
}
rokPlan.addEventListener("input", () => { planiraj(); $("#f-rok").value = rokPlan.value; });
planiraj();
/* ---------- citiranje ---------- */
const citeForm = $("#cite-form");
let stil = "apa";

function citiraj() {
  const v = {}, goli = {};
  $$("input", citeForm).forEach(i => {
    const x = i.value.trim();
    goli[i.name] = x || i.placeholder;
    v[i.name] = x ? esc(x) : `<span class="ph">${esc(i.placeholder)}</span>`;
  });
  const inicijal = esc([...goli.ime][0].toUpperCase());
  const prez = v.prezime;
  const R = {
    apa: [`${prez}, ${inicijal}. (${v.godina}). <i>${v.naslov}</i>. ${v.izdavac}.`, `U tekstu: (${prez}, ${v.godina})`],
    harvard: [`${prez}, ${inicijal}. (${v.godina}) <i>${v.naslov}</i>. ${v.mjesto}: ${v.izdavac}.`, `U tekstu: (${prez}, ${v.godina})`],
    vancouver: [`${prez} ${inicijal}. ${v.naslov}. ${v.mjesto}: ${v.izdavac}; ${v.godina}.`, "U tekstu: broj u zagradi, npr. (1), po redoslijedu pojavljivanja."],
    fusnota: [`${v.ime} ${prez}, <i>${v.naslov}</i> (${v.mjesto}: ${v.izdavac}, ${v.godina}), str. ${v.str}.`, "Navodi se na dnu stranice na kojoj citirate."]
  }[stil];
  $("#ref").innerHTML = R[0];
  $("#intext").innerHTML = R[1];
}
citeForm.addEventListener("input", citiraj);
$$(".tabs button").forEach(b => b.onclick = () => {
  stil = b.dataset.stil;
  $$(".tabs button").forEach(x => x.setAttribute("aria-selected", x === b));
  citiraj();
});
citiraj();

$("#copy-ref").onclick = async e => {
  const b = e.currentTarget, ref = $("#ref");
  if ($(".ph", ref)) { b.textContent = "Prvo popunite sva polja"; }
  else b.textContent = await kopiraj(ref.textContent, ref.innerHTML) ? "Kopirano" : "Označite tekst i kopirajte ručno";
  setTimeout(() => b.textContent = "Kopirajte referencu", 2200);
};

(() => {
const mirno = smanjenoKretanje;
const SLOVA = "abcčćdđefghijklmnoprsštuvzžAMOSVR";
const slovo = () => SLOVA[Math.random() * SLOVA.length | 0];
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- 4. pečat kada igrač sam nađe svih pet grešaka ---------- */
const papir = $("#paper");
if (papir) {
  let otkriveno = false;
  $("#reveal").addEventListener("click", () => {
    otkriveno = $$("#dots i.on").length > 0; // "Igrajte ponovo" vraća na nulu
    if (!otkriveno) $(".pecat", papir)?.remove();
  });
  const nakon = e => {
    if (!e.target.closest(".sent") || otkriveno || $(".pecat", papir) || $$("#dots i.on").length < 5) return;
    papir.insertAdjacentHTML("beforeend", `<div class="pecat" role="status">Odobreno<small>Moje slovo</small></div>`);
    if (mirno) return;
    const r = $(".pecat", papir).getBoundingClientRect();
    for (let i = 0; i < 70; i++) {
      const s = document.createElement("span");
      s.className = "leti"; s.textContent = slovo(); s.setAttribute("aria-hidden", "true");
      document.body.append(s);
      const x = r.left + r.width / 2, y = r.top + r.height / 2, kut = rnd(0, 6.28), d = rnd(90, 360);
      s.animate([
        { transform: `translate(${x}px,${y}px) scale(.6)`, opacity: 1 },
        { transform: `translate(${x + Math.cos(kut) * d}px,${y + Math.sin(kut) * d}px) scale(1.7) rotate(${rnd(-200, 200)}deg)`, opacity: 1, offset: .6 },
        { transform: `translate(${x + Math.cos(kut) * d * 1.1}px,${y + Math.sin(kut) * d + 140}px) scale(1.2) rotate(${rnd(-300, 300)}deg)`, opacity: 0 }
      ], { duration: rnd(900, 1700), delay: 280, easing: "cubic-bezier(.15,.7,.4,1)", fill: "backwards" }).onfinish = () => s.remove();
    }
  };
  papir.addEventListener("click", nakon);
  papir.addEventListener("keyup", e => (e.key === "Enter" || e.key === " ") && nakon(e));
}

/* ---------- 5. trening za odbranu ---------- */
const odbrana = $("#odbrana");
if (odbrana) {
  const PITANJA = [
    ["Zašto ste odabrali baš ovu temu?", "Povežite lični interes s jednim konkretnim problemom iz struke."],
    ["Koji je glavni cilj vašeg rada?", "Jedna jasna rečenica, istim riječima kao u uvodu."],
    ["Zašto ste koristili baš tu metodu?", "Recite šta ste željeli saznati i zašto vam je ta metoda to omogućila."],
    ["Kako ste birali uzorak?", "Navedite ko, koliko i po kojem kriteriju. Priznajte ograničenja."],
    ["Koja su ograničenja vašeg istraživanja?", "Imenujte dva i recite kako bi ih buduće istraživanje uklonilo."],
    ["Koji vas je nalaz najviše iznenadio?", "Izdvojite jedan, uz broj ili primjer, pa ponudite objašnjenje."],
    ["Kako se vaši rezultati uklapaju u ranija istraživanja?", "Spomenite jednog autora s kojim se slažete i jednog od kojeg odstupate."],
    ["Kome vaš rad može koristiti u praksi?", "Budite konkretni: ustanova, zanimanje ili odluka koju olakšava."],
    ["Šta biste uradili drugačije da krećete ispočetka?", "Ovo nije zamka. Pokažite šta ste naučili."],
    ["Objasnite svoj rad u tri rečenice.", "Problem, metoda, glavni nalaz. Tim redom."]
  ];
  const karta = $("#karta"), pitanje = $("#pitanje"), savjet = $("#savjet");
  const sat = $("#sat"), start = $("#start"), pokazi = $("#pokazi-savjet");
  let spil = [], broj = 0, tajmer, kraj;

  function stani() {
    clearInterval(tajmer); tajmer = null;
    sat.style.setProperty("--p", 1); $("b", sat).textContent = 60;
    start.textContent = "Pokrenite 60 sekundi";
    sat.classList.remove("gotovo");
  }
  function izvuci() {
    if (!spil.length) spil = PITANJA.map((_, i) => i).sort(() => Math.random() - .5);
    const [q, s] = PITANJA[spil.pop()];
    stani();
    const upisi = () => {
      pitanje.textContent = q; savjet.textContent = s; savjet.hidden = true;
      pokazi.hidden = start.hidden = sat.hidden = false;
      $("#broj-pitanja").textContent = `Pitanje ${++broj}`;
      $("#izvuci").textContent = "Sljedeće pitanje";
    };
    if (mirno) return upisi();
    karta.animate([{ transform: "rotateY(0)" }, { transform: "rotateY(90deg)" }], { duration: 170, easing: "ease-in" })
      .finished.then(() => {
        upisi();
        karta.animate([{ transform: "rotateY(-90deg)" }, { transform: "rotateY(0)" }], { duration: 260, easing: "ease-out" });
      });
  }
  $("#izvuci").onclick = izvuci;
  pokazi.onclick = () => { savjet.hidden = !savjet.hidden; };
  start.onclick = () => {
    if (tajmer) return stani();
    stani();
    kraj = Date.now() + 60000;
    start.textContent = "Zaustavite";
    tajmer = setInterval(() => {
      const ost = Math.max(0, (kraj - Date.now()) / 1000);
      sat.style.setProperty("--p", ost / 60);
      $("b", sat).textContent = Math.ceil(ost);
      if (!ost) {
        clearInterval(tajmer); tajmer = null;
        sat.classList.add("gotovo");
        savjet.hidden = false;
        start.textContent = "Još jednom";
      }
    }, 100);
  };
  odbrana.addEventListener("pointermove", e => {
    const r = odbrana.getBoundingClientRect();
    odbrana.style.setProperty("--lx", e.clientX - r.left + "px");
    odbrana.style.setProperty("--ly", e.clientY - r.top + "px");
  });
}
})();
