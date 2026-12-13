/* ============ PODEŠAVANJA: popuniti nakon potvrde vlasnika ============ */
const KONTAKT = {
  endpoint: "",   // URL servisa koji prima obrazac s prilozima (npr. Formspree, Web3Forms ili vlastiti server)
  whatsapp: "38763691616",   // samo cifre s pozivnim brojem
  email: ""       // npr. "upiti@mojeslovo.ba"; dok nije potvrđen, ne objavljuje se
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const smanjenoKretanje = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- mjerenje: dva odvojena događaja, bez sadržaja obrasca i priloga ----------
   Radi tek kad se na stranicu doda GA4 (gtag) i/ili Meta Pixel (fbq), nakon potvrde
   ID-jeva i saglasnosti za kolačiće. Do tada ne šalje ništa nikamo. */
function mjeri(dogadjaj, detalj) {
  try {
    if (window.gtag) gtag("event", dogadjaj, detalj || {});
    if (window.fbq) fbq("trackCustom", dogadjaj, detalj || {});
    (window.dataLayer = window.dataLayer || []).push({ event: dogadjaj, ...(detalj || {}) });
  } catch { /* mjerenje nikad ne smije pokvariti stranicu */ }
}
document.addEventListener("click", e => {
  if (e.target.closest("a[data-wa]")) mjeri("klik_whatsapp", { stranica: location.pathname });
});

/* UTM oznake iz kampanja pamtimo za ovu posjetu */
const UTM = (() => {
  const p = new URLSearchParams(location.search), o = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(k => p.get(k) && (o[k] = p.get(k).slice(0, 60)));
  try {
    if (Object.keys(o).length) sessionStorage.setItem("utm", JSON.stringify(o));
    return JSON.parse(sessionStorage.getItem("utm") || "{}");
  } catch { return o; }
})();

/* ---------- zaglavlje i meni ---------- */
const top_ = $("#top"), burger = $(".burger");
const naSkrol = () => top_.classList.toggle("solid", scrollY > 30);
addEventListener("scroll", naSkrol, { passive: true }); naSkrol();
function meni(otvoren) {
  top_.classList.toggle("open", otvoren);
  burger.setAttribute("aria-expanded", otvoren);
  burger.setAttribute("aria-label", otvoren ? "Zatvori meni" : "Otvori meni");
}
burger.onclick = () => meni(!top_.classList.contains("open"));
$$("#meni a, .top-cta").forEach(a => a.addEventListener("click", () => meni(false)));
addEventListener("keydown", e => e.key === "Escape" && meni(false));
$("#y").textContent = new Date().getFullYear();

/* zlatna nit napretka kroz stranicu */
const nit = $("#nit");
const pomak = () => nit.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
addEventListener("scroll", pomak, { passive: true }); pomak();

/* ---------- vrsta usluge u obrascu ---------- */
const select = $("#f-usluga");
function odaberiUslugu(ime) { if (ime && [...select.options].some(o => o.value === ime)) select.value = ime; }
odaberiUslugu($("#form").dataset.default);
document.addEventListener("click", e => {
  const a = e.target.closest("a[data-usluga]");
  if (a) odaberiUslugu(a.dataset.usluga);
});

/* datum: najraniji rok je danas */
const lokalniISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const danas = new Date(); danas.setHours(12, 0, 0, 0);
const plusDana = n => { const d = new Date(danas); d.setDate(d.getDate() + n); return d; };
const datum = d => `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}.`;
$("#f-rok").min = lokalniISO(danas);

const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
async function kopiraj(tekst, html) {
  try {
    if (html && window.ClipboardItem) {
      await navigator.clipboard.write([new ClipboardItem({
        "text/plain": new Blob([tekst], { type: "text/plain" }),
        "text/html": new Blob([html], { type: "text/html" })
      })]);
    } else await navigator.clipboard.writeText(tekst);
    return true;
  } catch { return false; }
}

/* ---------- obrazac za upit ---------- */
const form = $("#form"), done = $("#done"), files = $("#f-files");
const MAX = 10 * 1024 * 1024;
if (!KONTAKT.endpoint) $("#file-note").textContent = "PDF, Word, JPG ili PNG. Priloge dodajte u razgovoru nakon što pošaljete poruku.";

$("#bez-teme").onchange = e => { $("#f-tema").disabled = e.target.checked; };
$("#bez-roka").onchange = e => { $("#f-rok").disabled = e.target.checked; };

function greska(polje, poruka) {
  const em = $("em", polje.closest("label"));
  if (em) em.textContent = poruka;
  polje.setAttribute("aria-invalid", !!poruka);
  return poruka ? polje : null;
}
function provjeriFormu() {
  const f = form.elements;
  const bezKontakta = !f.email.value.trim() && !f.telefon.value.trim();
  const losi = [
    greska(f.email, bezKontakta ? "Upišite e-mail ili telefon, da vam se možemo javiti." : f.email.value && !f.email.validity.valid ? "E-mail adresa nije potpuna." : ""),
    greska(f.tema, f.bez_teme.checked || f.tema.value.trim() ? "" : "Upišite temu ili označite da još nije definisana."),
    greska(files, [...files.files].reduce((s, x) => s + x.size, 0) > MAX ? "Prilozi su veći od 10 MB. Uklonite neki." :
      [...files.files].some(x => !/\.(pdf|docx?|jpe?g|png)$/i.test(x.name)) ? "Dozvoljeni su PDF, Word, JPG i PNG." : ""),
    greska(f.privatnost, f.privatnost.checked ? "" : "Potvrdite da se slažete s obradom podataka.")
  ].filter(Boolean);
  losi[0]?.focus();
  return !losi.length;
}

function tekstUpita() {
  const f = form.elements;
  const red = [
    "Pozdrav, zanima me ponuda.",
    "​",
    f.ime.value.trim() && `Ime: ${f.ime.value.trim()}`,
    f.email.value && `E-mail: ${f.email.value.trim()}`,
    f.telefon.value && `Telefon: ${f.telefon.value.trim()}`,
    `Usluga: ${f.usluga.value}`,
    `Tema: ${f.bez_teme.checked ? "još nije definisana" : f.tema.value.trim()}`,
    f.fakultet.value && `Ustanova: ${f.fakultet.value.trim()}`,
    f.stranice.value && `Predviđeni obim: ${f.stranice.value.trim()}`,
    `Rok: ${f.bez_roka.checked || !f.rok.value ? "još nije poznat" : datum(new Date(f.rok.value + "T12:00"))}`,
    f.info.value && `Dodatne upute: ${f.info.value.trim()}`,
    files.files.length && `Priloge šaljem uz poruku: ${[...files.files].map(x => x.name).join(", ")}`
  ];
  return red.filter(x => typeof x === "string" && x).join("\n").replace("​", "");
}

function prikazi(html) {
  form.hidden = true; done.hidden = false; done.innerHTML = html;
  done.focus({ preventScroll: true });
  done.parentElement.scrollIntoView({ block: "start" });
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  $("#form-error").textContent = "";
  if (!provjeriFormu()) return;

  if (KONTAKT.endpoint) {
    const b = $("#send"); b.disabled = true; b.textContent = "Šaljemo…";
    try {
      const data = new FormData(form);
      Object.entries(UTM).forEach(([k, v]) => data.append(k, v));
      data.append("stranica", location.pathname);
      const r = await fetch(KONTAKT.endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!r.ok) throw 0;
      mjeri("upit_poslan", { usluga: form.elements.usluga.value }); // samo naziv usluge, nikad podaci iz obrasca
      prikazi("<h3>Hvala na upitu.</h3><p>Vaše podatke smo zaprimili. Kontaktirat ćemo vas nakon pregleda dostavljenih informacija.</p>");
    } catch {
      $("#form-error").textContent = "Upit nije poslan. Provjerite internet i pokušajte ponovo ili nam pišite na WhatsApp ili Instagramu.";
    }
    b.disabled = false; b.textContent = "Pošaljite upit";
    return;
  }

  // bez servera: upit se priprema, a korisnik ga šalje porukom
  const t = tekstUpita(), q = encodeURIComponent(t);
  prikazi(`
    <h3>Vaš upit je spreman, još nije poslan.</h3>
    <p>${KONTAKT.whatsapp ? "Otvorite WhatsApp, provjerite poruku i pošaljite je. Priloge dodajte u istom razgovoru." : "Kopirajte tekst i zalijepite ga u poruku."}</p>
    <pre></pre>
    <div class="actions">
      ${KONTAKT.whatsapp ? `<a class="btn gold" data-wa target="_blank" rel="noopener" href="https://wa.me/${KONTAKT.whatsapp}?text=${q}">Pošaljite na WhatsApp</a>` : ""}
      <button type="button" class="btn dark" id="ig">Kopirajte i otvorite Instagram</button>
      ${KONTAKT.email ? `<a class="btn dark" href="mailto:${KONTAKT.email}?subject=${encodeURIComponent("Upit za ponudu")}&body=${q}">Pošaljite e-mailom</a>` : ""}
      <button type="button" class="btn line" id="nazad">Izmijenite upit</button>
    </div>
    <p class="fine" id="ig-status" role="status"></p>`);
  $("pre", done).textContent = t;
  $("#ig").onclick = async () => {
    window.open("https://ig.me/m/moje.slovo", "_blank", "noopener");
    $("#ig-status").textContent = await kopiraj(t) ? "Tekst je kopiran. Zalijepite ga u poruku i pošaljite." : "Kopiranje nije uspjelo. Označite tekst iznad i kopirajte ga ručno.";
  };
  $("#nazad").onclick = () => { done.hidden = true; form.hidden = false; };
});

/* ---------- pravni tekstovi (nacrt) ---------- */
const DOKUMENTI = {
  privatnost: `<h3>Politika privatnosti</h3><p><strong>Nacrt, potrebno potvrditi prije objave.</strong></p><p>Podatke iz upita koristimo samo da bismo pripremili ponudu i komunicirali s vama. Ne prodajemo ih i ne dijelimo s trećim stranama bez vaše saglasnosti.</p><p>Dostavljene materijale čuvamo povjerljivo. Rokovi čuvanja i brisanja materijala biće navedeni nakon potvrde vlasnika. Možete zatražiti uvid, ispravku ili brisanje svojih podataka.</p><p>Stranica trenutno ne koristi kolačiće za praćenje. Ako se uvede analitika, tražit ćemo vašu saglasnost.</p>`,
  uslovi: `<h3>Uslovi saradnje</h3><p><strong>Nacrt, potrebno potvrditi prije objave.</strong></p><p>Cijena, obim podrške, rok i uslovi korekcija utvrđuju se u individualnoj ponudi.</p><p>Podrška je usmjerena na savjetovanje, istraživanje, uređivanje i učenje. Student ostaje odgovoran za vlastito autorstvo i predaju rada. Ocjene se ne obećavaju.</p>`
};
$$("[data-doc]").forEach(b => b.onclick = e => {
  e.preventDefault();
  $("#doc-body").innerHTML = DOKUMENTI[b.dataset.doc];
  $("#doc").showModal();
});

/* ---------- donja traka na mobitelu: WhatsApp i ponuda ----------
   Skriva se dok je na ekranu obrazac ili podnožje, da nikad ne prekriva polja ni dugmad. */
const vidljivo = new Set();
const traka = $("#sticky");
const io = new IntersectionObserver(es => {
  es.forEach(e => e.isIntersecting ? vidljivo.add(e.target) : vidljivo.delete(e.target));
  traka.classList.toggle("off", vidljivo.size > 0);
});
[$("#upit"), $("footer")].forEach(el => el && io.observe(el));
