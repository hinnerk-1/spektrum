"use strict";

// Texte -----------------------------------------------------------------------------
const ALLTAG = {
  radio: { titel: "UKW-Sender und Radio", satz: "Ein UKW-Sender strahlt Radiowellen um 100 MHz ab. Das Radio fängt einen winzigen Teil davon auf und macht Musik daraus. Mobilfunk liegt schon bei den Mikrowellen." },
  microwave: { titel: "Mikrowellenherd", satz: "Im Herd schwingt das elektrische Feld milliardenfach pro Sekunde hin und her. Wassermoleküle im Essen nehmen dabei Energie auf – der Tee wird warm." },
  infrared: { titel: "Wärmebildkamera", satz: "Alles Warme sendet Infrarotstrahlung aus, auch du und ein Lagerfeuer. Die Kamera misst sie und färbt warme Stellen hell und kalte dunkel." },
  visible: { titel: "Regenbogen", satz: "Regentropfen lenken jede Wellenlänge etwas anders ab. So zerfällt Sonnenlicht in die Farben von Rot bis Violett." },
  ultraviolet: { titel: "Sonnencreme", satz: "Die Sonne schickt auch ultraviolette Strahlung. Du siehst sie nicht, aber sie kann einen Sonnenbrand auslösen. Sonnencreme hält einen Teil davon ab." },
  xray: { titel: "Röntgenbild", satz: "Röntgenstrahlung geht durch weiches Gewebe leichter hindurch als durch Knochen. Hinter den Knochen bleibt der Film hell – so entsteht das Bild der Hand." },
  gamma: { titel: "Strahlentherapie", satz: "Sehr energiereiche Strahlung kann Zellen schädigen. In der Klinik wird sie deshalb genau auf einen Tumor gerichtet, damit möglichst wenig gesundes Gewebe getroffen wird." }
};

const SPANNE = { radio: "1 m bis über 100 km", microwave: "1 mm bis 1 m", infrared: "750 nm bis 1 mm", visible: "380 bis 750 nm", ultraviolet: "10 bis 380 nm", xray: "10 pm bis 10 nm", gamma: "unter 10 pm" };

const SKALEN = {
  wavelength: { einheit: "Wellenlänge in Metern", richtung: "← länger · kürzer →", ticks: [4, 2, 0, -2, -4, -6, -8, -10, -12], p: e => pAtLambda(10 ** e), suffix: " m" },
  frequency: { einheit: "Frequenz in Hertz", richtung: "← niedriger · höher →", ticks: [3, 6, 9, 12, 15, 18, 21], p: e => e, suffix: " Hz" },
  energy: { einheit: "Energie je Photon in Elektronenvolt", richtung: "← weniger · mehr →", ticks: [-10, -8, -6, -4, -2, 0, 2, 4, 6], p: e => pAtEnergy(10 ** e), suffix: " eV" }
};

const GROESSEN = [[100, "Fußballfeld"], [1, "Mensch"], [1e-2, "Fingernagel"], [1e-5, "Zelle"], [1e-7, "Virus"], [1e-10, "Atom"]];

const EBENEN = {
  ion: "Schraffiert: Photonen mit mehr als etwa 10 eV können Elektronen aus Atomen lösen (ionisieren). Die Grenze ist ein Richtwert – sie hängt vom Stoff ab.",
  air: "Hell bleibt, was die Atmosphäre gut durchlässt: sichtbares Licht, Radiowellen und einige Infrarot-Fenster. Den Rest schlucken Luft, Wasserdampf und Ozon."
};

const FRAGEN = [
  { frage: "Welche Strahlung misst eine Wärmebildkamera?", bereich: "infrared", hilfe: "Suche direkt neben dem roten Ende des Lichts.", gut: "Warme Körper strahlen vor allem im Infrarot." },
  { frage: "Ein Handy sendet bei 2 GHz. In welchem Feld unseres Bands liegt das Signal?", bereich: "microwave", hilfe: "Rechne λ = c / f: 3·10⁸ m/s geteilt durch 2·10⁹ Hz. Unsere Mikrowellen reichen von 1 mm bis 1 m.", gut: "Bei 2 GHz ist die Welle rund 15 cm lang. Das liegt im Feld Mikrowellen, auch wenn man Mobilfunk oft Funk nennt." },
  { frage: "Was wird zum Durchleuchten von Knochen genutzt?", bereich: "xray", hilfe: "Die Strahlung muss viel Energie haben, aber nicht die meiste.", gut: "Röntgenstrahlung durchdringt Gewebe, Knochen halten mehr davon auf." },
  { frage: "Was wärmt den Tee im Mikrowellengerät?", bereich: "microwave", hilfe: "Der Name des Geräts verrät es schon.", gut: "Mikrowellen geben Energie an Wassermoleküle ab." },
  { frage: "Welche Strahlung kann Sonnenbrand auslösen?", bereich: "ultraviolet", hilfe: "Sie liegt jenseits von Violett.", gut: "Ultraviolett hat mehr Energie je Photon als sichtbares Licht." },
  { frage: "Was liegt zwischen Infrarot und Ultraviolett?", bereich: "visible", hilfe: "Es ist der schmale, leuchtende Streifen.", gut: "Sichtbares Licht ist nur ein winziger Teil des Bands." },
  { frage: "Was passiert mit der Frequenz, wenn die Wellenlänge kürzer wird?", wahl: ["Sie sinkt", "Sie bleibt gleich", "Sie steigt"], richtig: 2, hilfe: "Stell dir mehr Wellenberge auf derselben Strecke vor.", gut: "Im Vakuum gilt λ = c / f. Kürzere Welle heißt höhere Frequenz." },
  { frage: "Die Frequenz verdoppelt sich. Was passiert mit der Energie eines Photons?", wahl: ["Sie halbiert sich", "Sie verdoppelt sich", "Sie bleibt gleich"], richtig: 1, hilfe: "In E = h · f bleibt h immer gleich.", gut: "Die Energie wächst im gleichen Verhältnis wie die Frequenz." }
];

const MYTHEN = [
  ["Eine höhere Frequenz macht Licht schneller.", "Im Vakuum sind alle elektromagnetischen Wellen gleich schnell. Bei höherer Frequenz liegen die Wellenberge nur dichter. Probier es im Versuch aus."],
  ["Licht und Radiowellen sind etwas völlig Verschiedenes.", "Beides sind elektromagnetische Wellen auf demselben Band. Sie unterscheiden sich nur in Wellenlänge, Frequenz und Energie je Photon."],
  ["Strahlung ist immer gefährlich.", "Es kommt auf die Energie je Photon, die Stärke und die Dauer an. Licht und Radiowellen sind im Alltag unbedenklich, UV und Röntgen brauchen Schutz."],
  ["Handystrahlung ist wie Röntgenstrahlung.", "Ein Röntgenphoton hat rund eine Milliarde Mal mehr Energie als ein Handy-Photon. Funkwellen können Atome nicht ionisieren."],
  ["Wie gelangt Energie vom Lagerfeuer zu deiner Haut?", "Das Feuer sendet Infrarotstrahlung aus. Sie erreicht dich auch ohne Berührung, deshalb spürst du die Wärme schon aus der Entfernung. Wärmeleitung und Strömung warmer Luft sind weitere Wege.", "Durch Strahlung"],
  ["UV-Licht kann man sehen.", "Ultraviolett ist kürzer als Violett und für unsere Augen unsichtbar. Das Lila einer Schwarzlichtlampe ist der sichtbare Rest ihres Lichts."]
];

function mitAlpha(f, a) { return f.startsWith("hsl(") ? f.replace(")", ` / ${a})`) : f.replace("rgb(", "rgba(").replace(")", `,${a})`); }

// Hilfen ---------------------------------------------------------------------------------
const $ = id => document.getElementById(id);
const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
const zahl = new Intl.NumberFormat("de-DE", { maximumSignificantDigits: 3 });
const hoch = e => String(e).split("").map(c => ({ "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" })[c]).join("");
function lesbar(v, einheit) {
  const e = Math.floor(Math.log10(v));
  if (e >= -2 && e <= 3) return zahl.format(v) + " " + einheit;
  return zahl.format(v / 10 ** e) + "·10" + hoch(e) + " " + einheit;
}
function wellenlaenge(v) {
  if (v >= 1000) return lesbar(v / 1000, "km");
  if (v >= 1) return lesbar(v, "m");
  if (v >= .01) return lesbar(v * 100, "cm");
  if (v >= .001) return lesbar(v * 1000, "mm");
  if (v >= 1e-6) return lesbar(v * 1e6, "µm");
  if (v >= 1e-9) return lesbar(v * 1e9, "nm");
  return lesbar(v * 1e12, "pm");
}
function frequenz(v) {
  if (v >= 1e15) return lesbar(v, "Hz");
  if (v >= 1e12) return lesbar(v / 1e12, "THz");
  if (v >= 1e9) return lesbar(v / 1e9, "GHz");
  if (v >= 1e6) return lesbar(v / 1e6, "MHz");
  return lesbar(v / 1e3, "kHz");
}
function energie(v) {
  if (v >= 1e6) return lesbar(v / 1e6, "MeV");
  if (v >= 1e3) return lesbar(v / 1e3, "keV");
  return lesbar(v, "eV");
}

// Zustand -------------------------------------------------------------------------------------
const z = { p: pAtLambda(550e-9), skala: "wavelength", ebene: "spectrum", laeuft: !ruhig.matches, versatz: 0, bereich: null };
const leinwand = $("instrument");
let mass = null;   // Maße der Leinwand
let bandCache = null, bandSchluessel = "";

function masse() {
  const w = leinwand.clientWidth;
  const klein = w < 600;
  const hoch = innerHeight;
  const welleH = klein ? 92 : w < 1000 ? 136 : hoch < 900 ? 112 : 160;
  const bandY = welleH + 20;
  const bandH = klein ? 52 : w < 1000 ? 72 : hoch < 900 ? 64 : 80;
  const tickY = bandY + bandH + 10;
  const groesse = !klein && hoch >= 1000 && z.skala === "wavelength";
  const h = tickY + 22 + (groesse ? 36 : 0);
  return { w, klein, welleH, bandY, bandH, tickY, groesse, h };
}
const xAus = p => (p - P_MIN) / (P_MAX - P_MIN) * mass.w;
const pAus = x => Math.min(P_MAX, Math.max(P_MIN, P_MIN + x / mass.w * (P_MAX - P_MIN)));

function bandNeu() {
  const r = Math.min(3, devicePixelRatio || 1);
  const schluessel = [mass.w, mass.bandH, z.ebene, z.bereich?.id, r].join("|");
  if (schluessel === bandSchluessel) return;
  bandSchluessel = schluessel;
  bandCache = document.createElement("canvas");
  bandCache.width = Math.round(mass.w * r);
  bandCache.height = Math.round((mass.bandH + 2) * r);
  const c = bandCache.getContext("2d");
  c.scale(r, r);
  zeichneBand(c, 0, 1, mass.w, mass.bandH, { ebene: z.ebene, aktiv: z.bereich?.id });
}

function zeichne() {
  mass = masse();
  const { ctx, w } = passend(leinwand, mass.h);
  ctx.clearRect(0, 0, w, mass.h);
  const farbe = farbeBei(z.p, true);
  const cx = xAus(z.p);

  // Welle
  const welle = zeichneWelle(ctx, 0, 0, w, mass.welleH, { p: z.p, versatz: z.versatz, farbe });
  zeichneKlammer(ctx, 0, 0, w, welle, cx, "λ");
  // Die Welle zeigt nur „länger/kürzer“, nicht den Maßstab
  ctx.font = `500 ${mass.klein ? 11 : 12}px "DM Mono", monospace`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#a6b1c7";
  ctx.fillText(mass.klein ? "WELLE SCHEMATISCH" : "WELLE SCHEMATISCH · NICHT MASSSTÄBLICH", 0, mass.bandY - 8);

  // Band
  bandNeu();
  ctx.drawImage(bandCache, 0, mass.bandY - 1, mass.w, mass.bandH + 2);

  // Beschriftung „sichtbares Licht“ über dem Band
  const vx = (xAus(BEREICHE[3].start) + xAus(BEREICHE[4].start)) / 2;
  ctx.font = `500 ${mass.klein ? 11 : 12}px "DM Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#f4f1e6";
  ctx.fillText(mass.klein ? "LICHT ▾" : "SICHTBARES LICHT ▾", vx, mass.bandY - 8);

  // Ebenen-Beschriftung
  if (z.ebene === "ion") {
    const gx = xAus(IONISIEREND_AB);
    ctx.font = `600 ${mass.klein ? 11 : 13}px "Instrument Sans", sans-serif`;
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "top";
    ctx.textAlign = "right"; ctx.fillText("nicht ionisierend", gx - 8, mass.bandY + 8);
    ctx.textAlign = "left"; ctx.fillText("ionisierend", gx + 8, mass.bandY + 8);
  }
  if (z.ebene === "air") {
    ctx.font = `600 ${mass.klein ? 11 : 13}px "Instrument Sans", sans-serif`;
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "top";
    ctx.textAlign = "center";
    ctx.fillText("Radiofenster", (xAus(FENSTER[0][0]) + xAus(FENSTER[0][1])) / 2, mass.bandY + 8);
    const sperrText = mass.klein ? "blockiert" : "von der Luft geschluckt";
    const tw = ctx.measureText(sperrText).width;
    const sx = Math.min(w - tw / 2 - 10, (xAus(17) + xAus(21)) / 2);
    ctx.fillText(sperrText, sx, mass.bandY + 8);
  }

  // Ionisierungsgrenze (Richtwert 10 eV) immer sichtbar: gestrichelt durch das Band
  if (z.ebene === "spectrum") {
    const gx = xAus(IONISIEREND_AB);
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(gx, mass.bandY + 2); ctx.lineTo(gx, mass.bandY + mass.bandH - 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = `500 ${mass.klein ? 9 : 10}px "DM Mono", monospace`;
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    if (!mass.klein) ctx.fillText("10 eV", gx + 4, mass.bandY + mass.bandH - 6);
    ctx.restore();
  }

  // Leuchten an der gewählten Stelle
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const bloom = ctx.createRadialGradient(cx, mass.bandY + mass.bandH / 2, 0, cx, mass.bandY + mass.bandH / 2, mass.bandH);
  bloom.addColorStop(0, "rgba(255,255,255,.35)");
  bloom.addColorStop(.3, mitAlpha(farbe, .25));
  bloom.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(cx - mass.bandH, mass.bandY - mass.bandH / 2, mass.bandH * 2, mass.bandH * 2);
  ctx.restore();

  // Ablesestrich durch Welle und Band
  ctx.save();
  ctx.strokeStyle = farbe;
  ctx.shadowColor = farbe;
  ctx.shadowBlur = 12;
  ctx.lineWidth = 2;
  ctx.globalAlpha = .55;
  ctx.beginPath(); ctx.moveTo(cx, 28); ctx.lineTo(cx, mass.bandY + mass.bandH); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,.95)";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx, mass.bandY - 2); ctx.lineTo(cx, mass.bandY + mass.bandH + 2); ctx.stroke();
  // Griff
  const gy = mass.bandY + mass.bandH;
  ctx.fillStyle = "#f4f6fb";
  ctx.beginPath(); ctx.roundRect(cx - 8, gy - 12, 16, 24, 6); ctx.fill();
  ctx.strokeStyle = "#05070d"; ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.strokeStyle = "#6a7288"; ctx.lineWidth = 1;
  [-3, 0, 3].forEach(d => { ctx.beginPath(); ctx.moveTo(cx + d, gy - 5); ctx.lineTo(cx + d, gy + 5); ctx.stroke(); });

  // Skala
  const s = SKALEN[z.skala];
  ctx.font = `400 ${mass.klein ? 11 : 13}px "DM Mono", monospace`;
  ctx.fillStyle = "#a6b1c7";
  ctx.textBaseline = "top";
  const ticks = mass.klein && s.ticks.length > 7 ? s.ticks.filter((_, i) => i % 2 === 0) : s.ticks;
  ticks.forEach(e => {
    const x = xAus(s.p(e));
    if (x < -1 || x > w + 1) return;
    ctx.fillRect(x, gy + 12, 1, 6);
    const text = "10" + hoch(e);
    const tw = ctx.measureText(text).width;
    ctx.textAlign = "center";
    const tx = Math.min(w - tw / 2, Math.max(tw / 2, x));
    ctx.fillText(text, tx, gy + 20);
  });

  // Alltagsgrößen für die Wellenlänge
  if (mass.groesse) {
    const y = gy + 48;
    ctx.font = '400 12px "DM Mono", monospace';
    ctx.textAlign = "center";
    let frei = -Infinity;
    GROESSEN.forEach(([l, name]) => {
      const x = xAus(pAtLambda(l));
      const tb = ctx.measureText("≈ " + name).width;
      if (x - tb / 2 < frei + 12) return;
      frei = x + tb / 2;
      ctx.fillStyle = "rgba(166,177,199,.5)";
      ctx.fillRect(x, y - 4, 1, 4);
      ctx.fillStyle = "#8f9ab0";
      ctx.fillText("≈ " + name, x, y + 2);
    });
  }
}

// Anzeige und Texte aktualisieren
function aktualisieren() {
  const b = bereichBei(z.p);
  const l = lambdaAt(z.p), f = fAt(z.p), e = PLANCK_EV * f;
  document.documentElement.style.setProperty("--farbe", farbeBei(z.p, true));
  $("wert-wellenlaenge").textContent = wellenlaenge(l);
  $("wert-frequenz").textContent = frequenz(f);
  $("wert-energie").textContent = energie(e);
  leinwand.setAttribute("aria-valuenow", z.p.toFixed(2));
  leinwand.setAttribute("aria-valuetext", `${b.name}, Wellenlänge ${wellenlaenge(l)}, Frequenz ${frequenz(f)}`);
  if (b !== z.bereich) {
    z.bereich = b;
    const a = ALLTAG[b.id];
    $("szene-bild").innerHTML = SZENEN[b.id]();
    $("szene-kicker").textContent = b.name + " · im Alltag";
    $("szene-titel").textContent = a.titel;
    $("szene-satz").textContent = a.satz;
    $("bereich-auswahl").value = b.id;
  }
  const nm = l * 1e9, sichtbarAuge = nm >= 380 && nm <= 750;
  $("fakt-auge").textContent = sichtbarAuge ? "sichtbar" : "unsichtbar";
  $("fakt-auge").className = sichtbarAuge ? "nein" : "";
  $("fakt-ion").textContent = e >= 10 ? "ja · > 10 eV" : "nein · < 10 eV";
  $("fakt-ion").className = e >= 10 ? "ja" : "nein";
  $("szene-mass").textContent = `Wellenlänge hier: ${wellenlaenge(l)} · ganzer Bereich: ${SPANNE[b.id]}`;
  if (b.id === "visible") {
    const nm = Math.round(l * 1e9);
    $("farbe").value = nm;
    $("farbe-wert").textContent = nm + " nm";
    zeichnePrisma($("prisma"), nm, 1);
  }
  zeichne();
}

function setze(p) {
  z.p = Math.min(P_MAX, Math.max(P_MIN, p));
  aktualisieren();
}

// Bewegung der Welle: gleiche Geschwindigkeit für alle Wellenlängen (im Vakuum gilt c für alle)
let letzte = 0, bild = 0, sichtbar = true;
function lauf(t) {
  const dt = Math.min(.05, (t - letzte) / 1000 || 0);
  letzte = t;
  z.versatz += dt * (mass?.klein ? 36 : 56);
  zeichne();
  bild = z.laeuft && sichtbar ? requestAnimationFrame(lauf) : 0;
}
function starte() {
  if (!bild && z.laeuft && sichtbar) { letzte = performance.now(); bild = requestAnimationFrame(lauf); }
}
function bewegungKnopf() {
  const k = $("bewegung");
  k.setAttribute("aria-pressed", String(z.laeuft));
  const text = z.laeuft ? "Pause" : (ruhig.matches ? "Schritt weiter" : "Abspielen");
  k.querySelector(".knopf-text").textContent = text;
  k.setAttribute("aria-label", z.laeuft ? "Welle anhalten" : ruhig.matches ? "Welle einen Schritt weiter" : "Welle abspielen");
  k.querySelector("svg").innerHTML = z.laeuft ? '<rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/>' : '<path d="M4 2.5v11l9.5-5.5z"/>';
}
$("bewegung").addEventListener("click", () => {
  if (ruhig.matches) { // Bei reduzierter Bewegung: schrittweise
    z.versatz += bildWellenlaenge(z.p, mass.w) / 4;
    zeichne();
    return;
  }
  z.laeuft = !z.laeuft;
  bewegungKnopf();
  starte();
});
ruhig.addEventListener("change", () => { z.laeuft = !ruhig.matches; bewegungKnopf(); starte(); });
new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; starte(); }).observe(leinwand);
document.addEventListener("visibilitychange", () => { sichtbar = !document.hidden; starte(); });

// Ziehen und Tippen auf dem Instrument
let zieht = false;
function vonZeiger(ev) {
  const r = leinwand.getBoundingClientRect();
  setze(pAus(ev.clientX - r.left));
}
leinwand.addEventListener("pointerdown", ev => {
  if (!ev.isPrimary || ev.button !== 0) return;
  zieht = true;
  leinwand.setPointerCapture(ev.pointerId);
  vonZeiger(ev);
});
leinwand.addEventListener("pointermove", ev => { if (zieht && ev.isPrimary) vonZeiger(ev); });
leinwand.addEventListener("lostpointercapture", () => { zieht = false; });
leinwand.addEventListener("keydown", ev => {
  const d = { ArrowLeft: -.15, ArrowRight: .15, ArrowDown: -.15, ArrowUp: .15, PageDown: -1.5, PageUp: 1.5 }[ev.key];
  if (ev.key === "Home") { ev.preventDefault(); return setze(P_MIN); }
  if (ev.key === "End") { ev.preventDefault(); return setze(P_MAX); }
  if (d === undefined) return;
  ev.preventDefault();
  setze(z.p + d * (ev.shiftKey ? .1 : 1));
});

// Steuerung
function skalaSetzen(wert) {
  z.skala = wert;
  document.querySelectorAll("[data-skala-knopf]").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.skalaKnopf === wert)));
  $("skala-auswahl").value = wert;
  skalaText();
  zeichne();
}
document.querySelectorAll("[data-skala-knopf]").forEach(k => k.addEventListener("click", () => skalaSetzen(k.dataset.skalaKnopf)));
$("skala-auswahl").addEventListener("change", ev => skalaSetzen(ev.target.value));
function skalaText() {
  $("skala-einheit").textContent = SKALEN[z.skala].einheit;
  $("skala-richtung").textContent = SKALEN[z.skala].richtung;
  document.querySelectorAll(".ablesung [data-skala]").forEach(d => d.classList.toggle("an", d.dataset.skala === z.skala));
}
$("ebene").addEventListener("change", ev => {
  z.ebene = ev.target.value;
  $("ebene-hinweis").hidden = !EBENEN[z.ebene];
  $("ebene-hinweis").textContent = EBENEN[z.ebene] || "";
  zeichne();
});
BEREICHE.forEach(b => {
  $("bereich-auswahl").add(new Option(b.name, b.id));
});
$("bereich-auswahl").addEventListener("change", ev => setze(BEREICHE.find(b => b.id === ev.target.value).punkt));

// Prisma
let prismaBild = 0;
$("farbe").addEventListener("input", ev => {
  cancelAnimationFrame(prismaBild);
  const nm = Number(ev.target.value);
  const p = Math.min(BEREICHE[4].start - 1e-4, Math.max(BEREICHE[3].start + 1e-4, pAtLambda(nm * 1e-9)));
  setze(p);
  $("farbe").value = nm;
  $("farbe-wert").textContent = nm + " nm";
  zeichnePrisma($("prisma"), nm, 1);
});
$("prisma-start").addEventListener("click", () => {
  cancelAnimationFrame(prismaBild);
  const nm = Number($("farbe").value);
  if (ruhig.matches) return zeichnePrisma($("prisma"), nm, 1);
  const start = performance.now();
  const schritt = t => {
    const q = Math.min(1, (t - start) / 1100);
    zeichnePrisma($("prisma"), nm, 1 - (1 - q) ** 2);
    if (q < 1) prismaBild = requestAnimationFrame(schritt);
  };
  prismaBild = requestAnimationFrame(schritt);
});

// Üben: Bereich im Band oder per Taste wählen, dann prüfen ---------------------------------
// Es zählt nur der erste Versuch je Frage.
const quiz = { nr: 0, geloest: false, erster: true, punkte: 0, versucht: 0, auswahl: null, markiert: null, falsch: null };
const quizBand = $("quiz-band");
const TASTEN = { radio: "Radio", microwave: "Mikrowellen", infrared: "Infrarot", visible: "Sichtbar", ultraviolet: "UV", xray: "Röntgen", gamma: "Gamma" };
function quizZeichnen() { zeichneMiniBand(quizBand, { gewaehlt: quiz.auswahl, markiert: quiz.markiert, falsch: quiz.falsch }); }
function punkteZeigen() { $("punkte").textContent = `${quiz.punkte} / ${quiz.versucht}`; }
function frageZeigen() {
  const f = FRAGEN[quiz.nr];
  Object.assign(quiz, { geloest: false, erster: true, auswahl: null, markiert: null, falsch: null });
  $("quiz-frage").textContent = f.frage;
  $("quiz-rueckmeldung").textContent = f.bereich ? "Tippe ins Band oder wähle eine Taste, dann prüfe." : "Wähle eine Antwort.";
  $("quiz-weiter").hidden = true;
  $("quiz-pruefen").hidden = true;
  $("quiz-weiter").textContent = quiz.nr === FRAGEN.length - 1 ? "Neu starten" : "Weiter";
  quizBand.hidden = !f.bereich;
  const wahl = $("quiz-wahl");
  wahl.replaceChildren();
  wahl.classList.toggle("bereiche", !!f.bereich);
  if (f.bereich) {
    BEREICHE.forEach(b => {
      const k = document.createElement("button");
      k.type = "button"; k.className = "knopf"; k.textContent = TASTEN[b.id]; k.dataset.bereich = b.id;
      k.setAttribute("aria-pressed", "false");
      k.addEventListener("click", () => waehlen(b.id));
      wahl.append(k);
    });
    quizZeichnen();
    return;
  }
  f.wahl.forEach((text, i) => {
    const k = document.createElement("button");
    k.type = "button"; k.className = "knopf"; k.textContent = text;
    k.addEventListener("click", () => {
      if (quiz.geloest) return;
      const ok = i === f.richtig;
      k.classList.add(ok ? "richtig" : "falsch");
      auswerten(ok);
    });
    wahl.append(k);
  });
}
function tastenZeigen() {
  $("quiz-wahl").querySelectorAll("[data-bereich]").forEach(k => {
    const id = k.dataset.bereich;
    k.setAttribute("aria-pressed", String(id === quiz.auswahl));
    k.classList.toggle("richtig", id === quiz.markiert);
    k.classList.toggle("falsch", id === quiz.falsch && id !== quiz.auswahl);
  });
}
function waehlen(id) {
  if (quiz.geloest || !FRAGEN[quiz.nr].bereich) return;
  quiz.auswahl = id;
  $("quiz-rueckmeldung").textContent = `Gewählt: ${BEREICHE.find(b => b.id === id).name}. Jetzt prüfen.`;
  $("quiz-pruefen").hidden = false;
  tastenZeigen();
  quizZeichnen();
}
function pruefen() {
  const f = FRAGEN[quiz.nr];
  if (quiz.geloest || !f.bereich || !quiz.auswahl) return;
  const id = quiz.auswahl;
  quiz.auswahl = null;
  auswerten(id === f.bereich, id);
}
function auswerten(ok, id) {
  const f = FRAGEN[quiz.nr];
  if (quiz.erster) { quiz.versucht++; if (ok) quiz.punkte++; quiz.erster = false; }
  if (ok) { quiz.geloest = true; quiz.markiert = id || null; quiz.falsch = null; }
  else quiz.falsch = id || null;
  const name = id ? BEREICHE.find(b => b.id === id).name + ": " : "";
  $("quiz-rueckmeldung").textContent = (ok ? "Richtig. " : `Noch nicht. ${name}`) + (ok ? f.gut : f.hilfe);
  $("quiz-weiter").hidden = !ok;
  $("quiz-pruefen").hidden = true;
  punkteZeigen();
  if (f.bereich) { tastenZeigen(); quizZeichnen(); }
  if (ok && f.bereich) setze(BEREICHE.find(b => b.id === id).punkt);
}
// Genau der getroffene Bereich zählt – keine Trefferzone, die in Nachbarbereiche greift.
quizBand.addEventListener("click", ev => {
  const r = quizBand.getBoundingClientRect();
  waehlen(bereichBei(P_MIN + (ev.clientX - r.left) / r.width * (P_MAX - P_MIN)).id);
});
quizBand.addEventListener("keydown", ev => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
    ev.preventDefault();
    const i = BEREICHE.findIndex(b => b.id === quiz.auswahl);
    const n = i < 0 ? 3 : (i + (ev.key === "ArrowRight" ? 1 : -1) + BEREICHE.length) % BEREICHE.length;
    waehlen(BEREICHE[n].id);
  }
  if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pruefen(); }
});
$("quiz-pruefen").addEventListener("click", pruefen);
$("quiz-weiter").addEventListener("click", () => {
  quiz.nr = (quiz.nr + 1) % FRAGEN.length;
  if (quiz.nr === 0) { quiz.punkte = 0; quiz.versucht = 0; punkteZeigen(); }
  frageZeigen();
  (FRAGEN[quiz.nr].bereich ? quizBand : $("quiz-wahl").querySelector("button"))?.focus();
});

// Stolpersteine: jede Karte stellt das Modell passend ein -------------------------------------
const zumHelden = () => document.querySelector(".held").scrollIntoView({ behavior: ruhig.matches ? "auto" : "smooth", block: "start" });
let fahrt = 0;
function fahre(von, nach, dauer = 3200) {
  cancelAnimationFrame(fahrt);
  if (ruhig.matches) return setze(nach);
  const start = performance.now();
  const schritt = t => {
    const q = Math.min(1, (t - start) / dauer), e = q < .5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2;
    setze(von + (nach - von) * e);
    if (q < 1) fahrt = requestAnimationFrame(schritt);
  };
  setze(von);
  fahrt = requestAnimationFrame(schritt);
}
function ebeneSetzen(w) { $("ebene").value = w; $("ebene").dispatchEvent(new Event("change")); }
const PRUEFEN = [
  () => { // Frequenz und Tempo: der Versuch läuft von vorn
    $("versuch").scrollIntoView({ behavior: ruhig.matches ? "auto" : "smooth", block: "start" });
    document.querySelector('[data-mode="1"]').click();
    $("reset").click();
    if (!ruhig.matches) setTimeout(() => $("play").click(), 500);
  },
  () => { skalaSetzen("wavelength"); ebeneSetzen("spectrum"); zumHelden(); fahre(pAtLambda(3), pAtLambda(550e-9)); }, // Radiowellen → Licht in einer Fahrt
  () => { ebeneSetzen("ion"); setze(9); zumHelden(); },
  () => { skalaSetzen("energy"); ebeneSetzen("ion"); zumHelden(); fahre(9.3, pAtEnergy(30e3)); }, // 2 GHz → Röntgen
  () => { skalaSetzen("wavelength"); ebeneSetzen("spectrum"); setze(pAtLambda(10e-6)); zumHelden(); },
  () => { skalaSetzen("wavelength"); ebeneSetzen("spectrum"); setze(pAtLambda(300e-9)); zumHelden(); }
];
MYTHEN.forEach(([satz, antwort, urteil], i) => {
  const karte = document.createElement("article");
  karte.className = "mythos";
  const id = "mythos-" + i;
  karte.innerHTML = `<blockquote>${urteil ? satz : `„${satz}“`}</blockquote>
    <button type="button" class="knopf" aria-controls="${id}">Im Modell prüfen</button>
    <div class="aufgedeckt" id="${id}" hidden><p class="urteil${urteil ? " antwort" : ""}">${urteil || "Stimmt nicht"}</p><p>${antwort}</p></div>`;
  karte.querySelector("button").addEventListener("click", () => {
    karte.querySelector(".aufgedeckt").hidden = false;
    PRUEFEN[i]();
  });
  $("mythen").append(karte);
});

// Helden auf einen Bildschirm einpassen (breit: Szene links, Text rechts)
const breit = matchMedia("(min-width: 1001px)");
function heldEinpassen() {
  const held = document.querySelector(".held");
  if (!breit.matches) { held.style.removeProperty("--bild-b"); return; }
  const bild = $("szene-bild");
  const oben = bild.getBoundingClientRect().top + scrollY;
  const spalte = held.clientWidth;
  let hoehe = Math.max(240, Math.min(480, innerHeight - oben - 24));
  let breite = hoehe * 16 / 9;
  if (breite > spalte * .6) breite = spalte * .6;
  held.style.setProperty("--bild-b", Math.round(breite) + "px");
}

// Start ---------------------------------------------------------------------------------------
new ResizeObserver(() => { bandSchluessel = ""; zeichne(); heldEinpassen(); if (!quizBand.hidden) quizZeichnen(); zeichnePrisma($("prisma"), Number($("farbe").value), 1); }).observe(document.body);
skalaText();
bewegungKnopf();
aktualisieren();
zeichnePrisma($("prisma"), 550, 1);
frageZeigen();
starte();
heldEinpassen();
document.fonts?.ready.then(() => { bandSchluessel = ""; zeichne(); heldEinpassen(); quizZeichnen(); });
