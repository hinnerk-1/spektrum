"use strict";

// Physik und Daten ------------------------------------------------------------
const LICHT = 299792458;          // m/s
const PLANCK_EV = 4.135667696e-15; // eV·s
const P_MIN = 3, P_MAX = 21;       // Zehnerpotenzen der Frequenz (Hz)
const fAt = p => 10 ** p;
const lambdaAt = p => LICHT / fAt(p);
const pAtLambda = l => Math.log10(LICHT / l);
const pAtEnergy = e => Math.log10(e / PLANCK_EV);

// Farbton (hue) für gedämpfte Falschfarben; sichtbares Licht bekommt echte Farben.
const BEREICHE = [
  { id: "radio", name: "Radiowellen", kurz: "Radio", klein: "Radio", start: 3, punkt: 8, ton: 204 },
  { id: "microwave", name: "Mikrowellen", kurz: "Mikrowellen", klein: "Mikro", start: Math.log10(3e8), punkt: Math.log10(2.45e9), ton: 168 },
  { id: "infrared", name: "Infrarot", kurz: "Infrarot", klein: "IR", start: Math.log10(3e11), punkt: pAtLambda(10e-6), ton: 14 },
  { id: "visible", name: "Sichtbares Licht", kurz: "Licht", klein: "", start: pAtLambda(750e-9), punkt: pAtLambda(550e-9), ton: 60 },
  { id: "ultraviolet", name: "Ultraviolett", kurz: "UV", klein: "UV", start: pAtLambda(380e-9), punkt: pAtLambda(320e-9), ton: 272 },
  { id: "xray", name: "Röntgenstrahlung", kurz: "Röntgen", klein: "Rö", start: pAtLambda(10e-9), punkt: pAtLambda(.05e-9), ton: 214 },
  { id: "gamma", name: "Gammastrahlung", kurz: "Gamma", klein: "γ", start: pAtLambda(.01e-9), punkt: pAtLambda(.001e-9), ton: 326 }
];
const bereichBei = p => BEREICHE.findLast(b => p >= b.start) || BEREICHE[0];
const bereichEnde = i => BEREICHE[i + 1]?.start ?? P_MAX;

// Grobe Durchlassfenster der Atmosphäre (Zehnerpotenzen der Frequenz, Durchlässigkeit 0–1)
const FENSTER = [
  [pAtLambda(20), pAtLambda(1e-2), .95],          // Radiofenster ≈ 1 cm bis 20 m
  [pAtLambda(1e-2), pAtLambda(1e-3), .35],
  [pAtLambda(14e-6), pAtLambda(8e-6), .7],        // Infrarotfenster 8–14 µm
  [pAtLambda(5e-6), pAtLambda(3e-6), .55],        // 3–5 µm
  [pAtLambda(2.4e-6), pAtLambda(1e-6), .6],
  [pAtLambda(1e-6), pAtLambda(310e-9), .97]       // Licht und nahes UV
];
const IONISIEREND_AB = pAtEnergy(10); // Beispielgrenze 10 eV

function lightColor(nm) {
  const anchors = [[380, "#784bf2"], [430, "#6657ff"], [460, "#397fff"], [490, "#34d9ea"], [520, "#44dc78"],
    [565, "#b2ed54"], [585, "#ffe06a"], [615, "#ff9b52"], [650, "#f96058"], [750, "#bd4a61"]];
  const upper = anchors.findIndex(([limit]) => limit >= nm);
  if (upper <= 0) return anchors[upper === 0 ? 0 : anchors.length - 1][1];
  const [a, low] = anchors[upper - 1];
  const [b, high] = anchors[upper];
  const t = (nm - a) / (b - a);
  const ch = [1, 3, 5].map(o => Math.round(parseInt(low.slice(o, o + 2), 16) * (1 - t) + parseInt(high.slice(o, o + 2), 16) * t));
  return "rgb(" + ch.join(",") + ")";
}

// Farbe einer Stelle: sichtbar = echte Farbe, sonst Falschfarbe
function farbeBei(p, hell = false) {
  const b = bereichBei(p);
  if (b.id === "visible") return lightColor(lambdaAt(p) * 1e9);
  return hell ? `hsl(${b.ton} 70% 72%)` : `hsl(${b.ton} 26% 30%)`;
}

// Leinwand an Größe und Pixeldichte anpassen
function passend(canvas, hoehe) {
  const breite = canvas.clientWidth;
  if (hoehe) canvas.style.height = hoehe + "px";
  const h = hoehe || canvas.clientHeight;
  const r = Math.min(3, devicePixelRatio || 1);
  if (canvas.width !== Math.round(breite * r) || canvas.height !== Math.round(h * r)) {
    canvas.width = Math.round(breite * r);
    canvas.height = Math.round(h * r);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(r, 0, 0, r, 0, 0);
  return { ctx, w: breite, h };
}

// Körnung (einmal erzeugt)
const KORN = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const x = c.getContext("2d");
  const img = x.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c;
})();

// Das Band ---------------------------------------------------------------------
// Zeichnet das Spektralband in den Bereich (x, y, w, h). Wird zwischengespeichert.
function zeichneBand(ctx, x, y, w, h, { ebene, aktiv }) {
  const px = p => x + (p - P_MIN) / (P_MAX - P_MIN) * w;
  const r = Math.min(14, h / 4);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();

  // Spalte für Spalte: Falschfarben mit weichen Übergängen
  const schritt = .5;
  for (let sx = 0; sx < w; sx += schritt) {
    const p = P_MIN + (sx / w) * (P_MAX - P_MIN);
    const b = bereichBei(p);
    let farbe;
    if (b.id === "visible") {
      farbe = lightColor(lambdaAt(p) * 1e9);
    } else {
      const an = b.id === aktiv;
      farbe = `hsl(${b.ton} ${an ? 34 : 24}% ${an ? 33 : 24}%)`;
    }
    ctx.fillStyle = farbe;
    ctx.fillRect(x + sx, y, schritt + .6, h);
  }
  // Übergänge weich zeichnen
  BEREICHE.slice(1).forEach(b => {
    if (b.id === "visible" || b.id === "ultraviolet") return;
    const bx = px(b.start);
    const g = ctx.createLinearGradient(bx - 10, 0, bx + 10, 0);
    g.addColorStop(0, "rgba(8,10,18,0)");
    g.addColorStop(.5, "rgba(8,10,18,.35)");
    g.addColorStop(1, "rgba(8,10,18,0)");
    ctx.fillStyle = g;
    ctx.fillRect(bx - 10, y, 20, h);
  });

  // Film-Körnung und feine Rillen wie ein Beugungsgitter
  ctx.globalAlpha = .12;
  ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = ctx.createPattern(KORN, "repeat");
  ctx.fillRect(x, y, w, h);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = .07;
  ctx.fillStyle = "#000";
  for (let sx = 0; sx < w; sx += 3) ctx.fillRect(x + sx, y, 1, h);
  ctx.globalAlpha = 1;

  // Ebenen
  if (ebene === "ion") {
    const gx = px(IONISIEREND_AB);
    ctx.fillStyle = "rgba(6,8,15,.42)";
    ctx.fillRect(x, y, gx - x, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(gx, y, x + w - gx, h);
    ctx.clip();
    ctx.strokeStyle = "rgba(255,170,200,.42)";
    ctx.lineWidth = 2;
    for (let sx = gx - h; sx < x + w; sx += 9) {
      ctx.beginPath(); ctx.moveTo(sx, y + h); ctx.lineTo(sx + h, y); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
    ctx.setLineDash([]);
  } else if (ebene === "air") {
    // Blockiert: dunkler Nebel auf Hilfs-Canvas, damit Fenster das Band hell durchlassen.
    const dpr = Math.min(3, devicePixelRatio || 1);
    const nebel = document.createElement("canvas");
    nebel.width = Math.max(1, Math.round(w * dpr));
    nebel.height = Math.max(1, Math.round(h * dpr));
    const nc = nebel.getContext("2d");
    nc.scale(dpr, dpr);
    nc.fillStyle = "rgba(6,8,15,.78)";
    nc.fillRect(0, 0, w, h);
    nc.globalCompositeOperation = "destination-out";
    FENSTER.forEach(([a, b, d]) => {
      const ax = px(a) - x, bx = px(b) - x;
      const g = nc.createLinearGradient(ax, 0, bx, 0);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(.15, `rgba(0,0,0,${d})`);
      g.addColorStop(.85, `rgba(0,0,0,${d})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      nc.fillStyle = g;
      nc.fillRect(ax - 2, 0, bx - ax + 4, h);
    });
    ctx.drawImage(nebel, x, y, w, h);
  }

  // Glas: oben Glanz, unten Schatten
  const glas = ctx.createLinearGradient(0, y, 0, y + h);
  glas.addColorStop(0, "rgba(255,255,255,.16)");
  glas.addColorStop(.1, "rgba(255,255,255,.04)");
  glas.addColorStop(.55, "rgba(0,0,0,0)");
  glas.addColorStop(1, "rgba(0,0,0,.42)");
  ctx.fillStyle = glas;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  // Leuchten nur am sichtbaren Licht
  const va = px(BEREICHE[3].start), vb = px(BEREICHE[4].start);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const halo = ctx.createRadialGradient((va + vb) / 2, y + h / 2, 2, (va + vb) / 2, y + h / 2, h * 1.1);
  halo.addColorStop(0, "rgba(255,240,200,.22)");
  halo.addColorStop(1, "rgba(255,240,200,0)");
  ctx.fillStyle = halo;
  ctx.fillRect((va + vb) / 2 - h * 1.2, y - h * .6, h * 2.4, h * 2.2);
  ctx.restore();

  // Rand
  ctx.strokeStyle = "rgba(190,205,240,.22)";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x + .5, y + .5, w - 1, h - 1, r); ctx.stroke();

  // Beschriftung im Band
  const gross = w > 700;
  ctx.font = `500 ${gross ? 12 : 10}px "DM Mono", monospace`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  BEREICHE.forEach((b, i) => {
    if (b.id === "visible") return;
    const a = px(b.start), e = px(bereichEnde(i));
    const platz = e - a - 8;
    let text = b.kurz.toUpperCase();
    if (ctx.measureText(text).width > platz) text = b.klein === "γ" ? "γ" : b.klein.toUpperCase();
    if (!text || ctx.measureText(text).width > platz) return;
    ctx.fillStyle = b.id === aktiv ? "rgba(255,255,255,.96)" : "rgba(232,238,250,.78)";
    ctx.fillText(text, (a + e) / 2, y + h - (gross ? 18 : 13));
  });
}

// Welle --------------------------------------------------------------------------
// Bildschirm-Wellenlänge: logarithmisch von lang (Radio) bis kurz (Gamma)
function bildWellenlaenge(p, breite) {
  const lmax = Math.min(breite * .62, 720), lmin = breite < 600 ? 6 : 8;
  return lmax * (lmin / lmax) ** (((p - P_MIN) / (P_MAX - P_MIN)) ** 1.7);
}

function zeichneWelle(ctx, x0, y0, w, h, { p, versatz, farbe }) {
  const L = bildWellenlaenge(p, w);
  const mitte = y0 + h * .6;
  const A = h * .28;
  const phi = versatz; // in Pixeln entlang der Achse

  // Messraster
  ctx.fillStyle = "rgba(170,190,235,.14)";
  for (let gx = x0; gx <= x0 + w; gx += 24) for (let gy = y0 + 12; gy < y0 + h; gy += 24) ctx.fillRect(gx, gy, 1, 1);
  ctx.strokeStyle = "rgba(170,190,235,.28)";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, mitte); ctx.lineTo(x0 + w, mitte); ctx.stroke();

  const feld = x => Math.sin(2 * Math.PI * (x - x0 - phi) / L);
  const schritt = Math.max(.5, Math.min(2, L / 40));

  // Magnetfeld in Schrägansicht (räumliche Tiefe), gedämpft
  ctx.beginPath();
  for (let x = x0; x <= x0 + w; x += schritt) {
    const b = feld(x) * A * .62;
    ctx.lineTo(x + b * .28, mitte + b * .34);
  }
  ctx.strokeStyle = "rgba(170,190,235,.30)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // feine Feldvektoren
  if (L > 18) {
    ctx.strokeStyle = farbe;
    ctx.globalAlpha = .16;
    for (let x = x0 + ((phi % (L / 12)) + L / 12) % (L / 12); x <= x0 + w; x += L / 12) {
      ctx.beginPath(); ctx.moveTo(x, mitte); ctx.lineTo(x, mitte - feld(x) * A); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Elektrisches Feld: Leuchtspur
  const pfad = new Path2D();
  for (let x = x0; x <= x0 + w; x += schritt) pfad.lineTo(x, mitte - feld(x) * A);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = farbe;
  ctx.shadowColor = farbe;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalAlpha = .35; ctx.lineWidth = 7; ctx.shadowBlur = 26; ctx.stroke(pfad);
  ctx.globalAlpha = 1; ctx.lineWidth = 2.4; ctx.shadowBlur = 10; ctx.stroke(pfad);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,.75)";
  ctx.lineWidth = .9;
  ctx.stroke(pfad);

  // Ränder ausblenden (Tiefe)
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  [[x0, x0 + 40, 1, 0], [x0 + w - 40, x0 + w, 0, 1]].forEach(([a, b, s, e]) => {
    const g = ctx.createLinearGradient(a, 0, b, 0);
    g.addColorStop(0, `rgba(0,0,0,${s})`);
    g.addColorStop(1, `rgba(0,0,0,${e})`);
    ctx.fillStyle = g;
    ctx.fillRect(a, y0, b - a, h);
  });
  ctx.restore();
  return { L, mitte, A, phi };
}

// Klammer λ von Wellenberg zu Wellenberg, wandert mit der Welle
function zeichneKlammer(ctx, x0, y0, w, { L, mitte, A, phi }, cursorX, text) {
  // Wellenberge bei x = x0 + phi + L/4 + k·L
  const basis = x0 + phi + L / 4;
  let k = Math.floor((cursorX - L / 2 - basis) / L) + 1;
  if (L > w * .5) k = Math.floor((x0 + w / 2 - L / 2 - basis) / L) + 1;
  let a = basis + k * L, b = a + L;
  if (L < 22) { // sehr kurze Welle: mehrere Wellenlängen zusammenfassen
    const n = Math.ceil(60 / L);
    b = a + n * L;
    text = n + " λ";
  }
  const frac = ((cursorX - L / 2 - basis) / L) % 1;
  const sicht = L > w * .5 ? 1 : Math.max(.3, Math.min(1, Math.sin(Math.PI * ((frac + 1) % 1)) * 3));
  const oben = y0 + 22;
  ctx.save();
  ctx.globalAlpha = Math.max(0, sicht);
  ctx.strokeStyle = "rgba(235,240,255,.85)";
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 3]);
  [a, b].forEach(xx => { ctx.beginPath(); ctx.moveTo(xx, oben); ctx.lineTo(xx, mitte - A); ctx.stroke(); });
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(a, oben); ctx.lineTo(b, oben); ctx.stroke();
  [a, b].forEach(xx => { ctx.beginPath(); ctx.moveTo(xx, oben - 5); ctx.lineTo(xx, oben + 5); ctx.stroke(); });
  ctx.font = 'italic 18px "Instrument Serif", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.fillStyle = "#eef2ff";
  ctx.fillText(text, (a + b) / 2, oben - 4);
  ctx.restore();
}

// Prisma -------------------------------------------------------------------------
function zeichnePrisma(canvas, nm, fortschritt) {
  const { ctx, w, h } = passend(canvas);
  ctx.clearRect(0, 0, w, h);
  const s = Math.min(w / 640, h / 280);
  const ox = (w - 640 * s) / 2, oy = (h - 280 * s) / 2;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  const P = [[330, 40], [240, 230], [420, 230]];
  const punktAuf = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
  const ein = punktAuf(P[0], P[1], .46);
  const ausVon = l => punktAuf(P[0], P[2], .50 + (750 - l) / 370 * .09);
  const ausRot = ausVon(750), ausViolett = ausVon(380);

  // Lichtschein auf dem Tisch
  const tisch = ctx.createLinearGradient(0, 230, 0, 280);
  tisch.addColorStop(0, "rgba(140,160,210,.10)");
  tisch.addColorStop(1, "rgba(140,160,210,0)");
  ctx.fillStyle = tisch;
  ctx.fillRect(0, 230, 640, 50);

  // weißer Strahl und innerer Fächer im Glas
  const strahl = (a, b, farbe, breite, blur) => {
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b);
    ctx.strokeStyle = farbe; ctx.lineWidth = breite; ctx.shadowColor = farbe; ctx.shadowBlur = blur; ctx.stroke(); ctx.shadowBlur = 0;
  };
  ctx.globalCompositeOperation = "lighter";
  strahl([10, 148], ein, "rgba(255,255,255,.95)", 4, 16);
  ctx.beginPath();
  ctx.moveTo(...ein); ctx.lineTo(...ausRot); ctx.lineTo(...ausViolett); ctx.closePath();
  ctx.fillStyle = "rgba(255,255,255,.22)";
  ctx.fill();

  // Fächer: alle Farben brechen zur Basis hin, Violett stärker als Rot
  const t = fortschritt;
  const winkelVon = l => .16 + (750 - l) / 370 * .30;
  ctx.globalCompositeOperation = "source-over";
  for (let l = 380; l <= 750; l += 2) {
    const aus = ausVon(l), wl = winkelVon(l), len = 240 * t;
    ctx.globalAlpha = .2;
    strahl(ein, aus, lightColor(l), 1.5, 0);
    ctx.globalAlpha = .55;
    strahl(aus, [aus[0] + Math.cos(wl) * len, aus[1] + Math.sin(wl) * len], lightColor(l), 3, 0);
  }
  ctx.globalAlpha = 1;
  const aus = ausVon(nm), wk = winkelVon(nm);
  const len = 248 * t;
  const ziel = [aus[0] + Math.cos(wk) * len, aus[1] + Math.sin(wk) * len];
  ctx.globalCompositeOperation = "lighter";
  strahl(ein, aus, lightColor(nm), 2, 6);
  strahl(aus, ziel, lightColor(nm), 3, 16);
  strahl(aus, ziel, "rgba(255,255,255,.7)", 1, 0);
  ctx.globalCompositeOperation = "source-over";

  // Glaskörper
  const glas = ctx.createLinearGradient(240, 40, 420, 230);
  glas.addColorStop(0, "rgba(220,232,255,.28)");
  glas.addColorStop(.5, "rgba(150,170,220,.10)");
  glas.addColorStop(1, "rgba(220,232,255,.22)");
  ctx.beginPath(); ctx.moveTo(...P[0]); ctx.lineTo(...P[1]); ctx.lineTo(...P[2]); ctx.closePath();
  ctx.fillStyle = glas; ctx.fill();
  ctx.strokeStyle = "rgba(230,238,255,.7)"; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(326, 52); ctx.lineTo(254, 206);
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2; ctx.stroke();

  // Beschriftung
  ctx.font = '500 13px "DM Mono", monospace';
  ctx.fillStyle = "#c9d3ea";
  ctx.textAlign = "left";
  ctx.fillText("weißes Licht", 18, 126);
  if (t > .9) {
    ctx.textAlign = "right";
    ctx.fillStyle = "#eef2ff";
    const ty = aus[1] + Math.sin(wk) * 248;
    ctx.fillText(nm + " nm", 636, Math.max(24, Math.min(272, ty + (wk > .31 ? 16 : -10))));
  }
  ctx.restore();
}

// Kleines Antwort-Band für das Üben
function zeichneMiniBand(canvas, { gewaehlt, markiert, falsch }) {
  const { ctx, w, h } = passend(canvas);
  ctx.clearRect(0, 0, w, h);
  zeichneBand(ctx, 0, 0, w, h, { ebene: "spectrum", aktiv: markiert || gewaehlt });
  const px = p => (p - P_MIN) / (P_MAX - P_MIN) * w;
  // Rahmen um den ganzen Bereich; schmale Bereiche (Licht) bekommen einen mittigen Mindestrahmen
  [[falsch, "rgba(255,150,150,.95)"], [gewaehlt, "rgba(255,255,255,.98)"], [markiert, "rgba(160,255,200,.95)"]].forEach(([id, farbe]) => {
    if (!id) return;
    const i = BEREICHE.findIndex(b => b.id === id);
    const a = px(BEREICHE[i].start), e = px(bereichEnde(i));
    const bw = Math.max(10, e - a - 2), bx = Math.min(w - 1.5 - bw, Math.max(1.5, (a + e) / 2 - bw / 2));
    ctx.strokeStyle = farbe;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(bx, 1.5, bw, h - 3, Math.min(8, bw / 2)); ctx.stroke();
  });
}
