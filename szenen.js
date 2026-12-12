"use strict";

// Alltagsszenen als SVG (640 × 360). Jede Szene hat ein Emaille-Schild.

function schild(text) {
  const breite = text.length * 9.6 + 40;
  return `<g transform="translate(24 302)">
    <rect x="2" y="4" width="${breite}" height="36" rx="6" fill="#000" opacity=".35"/>
    <rect width="${breite}" height="36" rx="6" fill="#ece6d6"/>
    <rect x="3" y="3" width="${breite - 6}" height="30" rx="4" fill="none" stroke="#1c2230" stroke-opacity=".5"/>
    <circle cx="11" cy="18" r="2" fill="#8d877a"/><circle cx="${breite - 11}" cy="18" r="2" fill="#8d877a"/>
    <text x="${breite / 2}" y="23" text-anchor="middle" font-family="DM Mono, monospace" font-size="15" font-weight="500" fill="#151a26" letter-spacing=".5">${text}</text>
  </g>`;
}

function rahmen(inhalt, defs = "") {
  return `<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img">
    <defs>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="weich" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
      <radialGradient id="vignette" cx="50%" cy="45%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".55"/></radialGradient>
      ${defs}
    </defs>
    ${inhalt}
    <rect width="640" height="360" fill="url(#vignette)"/>
  </svg>`;
}

const SZENEN = {
  radio: () => {
    let mast = "";
    for (let i = 0; i < 9; i++) {
      const y1 = 80 + i * 22, y2 = y1 + 22;
      const w1 = 6 + i * 4.2, w2 = 6 + (i + 1) * 4.2;
      mast += `<line x1="${170 - w1}" y1="${y1}" x2="${170 + w2}" y2="${y2}"/><line x1="${170 + w1}" y1="${y1}" x2="${170 - w2}" y2="${y2}"/><line x1="${170 - w2}" y1="${y2}" x2="${170 + w2}" y2="${y2}"/>`;
    }
    let ringe = "";
    for (let i = 1; i <= 6; i++) ringe += `<path d="M ${170 + i * 34} ${74 - i * 20} A ${i * 40} ${i * 40} 0 0 1 ${170 + i * 34} ${74 + i * 20}" fill="none" stroke="hsl(204 75% 75%)" stroke-width="2.2" opacity="${(1 - i / 7).toFixed(2)}"/>`;
    return rahmen(`
      <rect width="640" height="360" fill="url(#himmel)"/>
      ${[[40, 40], [90, 120], [260, 30], [380, 60], [600, 40], [560, 110], [470, 24], [320, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#dfe8ff" opacity=".7"/>`).join("")}
      <path d="M0 290 Q 120 250 260 272 T 640 262 V360 H0Z" fill="#0d1424"/>
      <path d="M0 316 Q 200 290 400 310 T 640 300 V360 H0Z" fill="#0a0f1b"/>
      <g stroke="#7f8aa3" stroke-width="1.6">${mast}<line x1="170" y1="40" x2="170" y2="80"/></g>
      <circle cx="170" cy="40" r="12" fill="#ff4a4a" filter="url(#glow)"/><circle cx="170" cy="40" r="4" fill="#ffb0a8"/>
      ${ringe}
      <g transform="translate(382 184)">
        <ellipse cx="112" cy="138" rx="108" ry="8" fill="#000" opacity=".5" filter="url(#weich)"/>
        <rect x="20" y="-6" width="12" height="8" rx="2" fill="#7a8396"/>
        <line x1="26" y1="-4" x2="-4" y2="-50" stroke="#aeb8cc" stroke-width="4" stroke-linecap="round"/>
        <line x1="-4" y1="-50" x2="-34" y2="-96" stroke="#d5deef" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="-34" cy="-96" r="10" fill="hsl(204 80% 75%)" opacity=".35" filter="url(#glow)"/>
        <circle cx="-34" cy="-96" r="4" fill="#eef4ff"/>
        <path d="M56 2 V -16 Q 56 -24 64 -24 H 160 Q 168 -24 168 -16 V 2" fill="none" stroke="#5c6475" stroke-width="6" stroke-linecap="round"/>
        <path d="M56 2 V -16 Q 56 -24 64 -24 H 160 Q 168 -24 168 -16 V 2" fill="none" stroke="#9aa5bc" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>
        <rect x="18" y="135" width="22" height="4" rx="2" fill="#181d28"/>
        <rect x="184" y="135" width="22" height="4" rx="2" fill="#181d28"/>
        <rect x="0" y="0" width="224" height="136" rx="14" fill="url(#radioGehaeuse)" stroke="#5b6478" stroke-width="1.5"/>
        <rect x="10" y="10" width="204" height="116" rx="8" fill="#121722" stroke="#2d3548"/>
        <rect x="20" y="20" width="184" height="36" rx="5" fill="url(#skalaLicht)" stroke="#5f523a"/>
        ${Array.from({ length: 21 }, (_, i) => `<line x1="${32 + i * 8}" y1="${i % 4 === 0 ? 42 : 45}" x2="${32 + i * 8}" y2="50" stroke="#f0dfb8" stroke-width="${i % 4 === 0 ? 1.4 : 1}" opacity=".85"/>`).join("")}
        <text x="30" y="34" font-family="DM Mono, monospace" font-size="10" fill="#e8cfa0" opacity=".9">UKW</text>
        <text x="194" y="35" text-anchor="end" font-family="DM Mono, monospace" font-size="13" font-weight="500" fill="#fff4d4">100,0 MHz</text>
        <line x1="128" y1="22" x2="128" y2="54" stroke="#ff5247" stroke-width="2"/>
        <rect x="20" y="20" width="184" height="14" rx="4" fill="#fff" opacity=".08"/>
        <rect x="20" y="68" width="116" height="48" rx="6" fill="#0b0e16" stroke="#2f374a"/>
        <circle cx="78" cy="92" r="20" fill="#171d2a"/>
        ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="28" y="${74 + i * 7}" width="100" height="3" rx="1.5" fill="#2b3345"/>`).join("")}
        <circle cx="150" cy="74" r="3" fill="#6ef0a8"/>
        <circle cx="150" cy="108" r="6" fill="#242b3a" stroke="#5c667d"/>
        <circle cx="178" cy="92" r="21" fill="#1e2432" stroke="#6d778f" stroke-width="1.6"/>
        <circle cx="178" cy="92" r="14" fill="url(#knopfGrad)" stroke="#4c556a"/>
        <line x1="178" y1="79" x2="178" y2="87" stroke="#eef4ff" stroke-width="2.2" stroke-linecap="round"/>
      </g>
      ${schild("UKW-SENDER · RADIO")}
    `, `<linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081022"/><stop offset="1" stop-color="#1a2a48"/></linearGradient>
        <linearGradient id="radioGehaeuse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c4454"/><stop offset="1" stop-color="#1e2430"/></linearGradient>
        <linearGradient id="skalaLicht" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2e2618"/><stop offset=".5" stop-color="#5c4724"/><stop offset="1" stop-color="#2e2618"/></linearGradient>
        <linearGradient id="knopfGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4d566b"/><stop offset="1" stop-color="#232938"/></linearGradient>`);
  },

  microwave: () => rahmen(`
      <rect width="640" height="360" fill="#16130f"/>
      <rect y="284" width="640" height="76" fill="url(#platte)"/>
      <ellipse cx="320" cy="296" rx="250" ry="10" fill="#000" opacity=".5" filter="url(#weich)"/>
      <rect x="110" y="72" width="420" height="222" rx="18" fill="url(#gehaeuse)" stroke="#5d5f66"/>
      <rect x="130" y="92" width="280" height="182" rx="10" fill="#0b0a08"/>
      <rect x="138" y="100" width="264" height="166" rx="6" fill="url(#innen)"/>
      <g stroke="hsl(168 60% 75%)" stroke-width="1.6" fill="none" opacity=".45">
        <path d="M150 140 q 12 -10 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0"/>
        <path d="M150 170 q 12 -10 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0" opacity=".6"/>
      </g>
      <ellipse cx="270" cy="250" rx="96" ry="12" fill="#e7d7b8" opacity=".85"/>
      <path d="M234 196 h64 v44 q0 14 -14 14 h-36 q-14 0 -14 -14Z" fill="#f2efe8"/>
      <path d="M298 206 q22 0 22 16 q0 16 -22 16" fill="none" stroke="#f2efe8" stroke-width="7"/>
      <ellipse cx="266" cy="198" rx="32" ry="6" fill="#7a4a2a"/>
      <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7" filter="url(#weich)">
        <path d="M252 186 c -8 -14 8 -20 0 -36"/><path d="M272 186 c -8 -14 8 -20 0 -36"/><path d="M290 186 c -8 -14 8 -20 0 -36"/>
      </g>
      <rect x="138" y="100" width="264" height="166" rx="6" fill="url(#scheibe)"/>
      <rect x="428" y="96" width="84" height="36" rx="5" fill="#071a10"/>
      <text x="470" y="122" text-anchor="middle" font-family="DM Mono, monospace" font-size="20" fill="#7dffb0" filter="url(#weich)" opacity=".7">0:45</text>
      <text x="470" y="122" text-anchor="middle" font-family="DM Mono, monospace" font-size="20" fill="#b8ffd4">0:45</text>
      ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<circle cx="${446 + c * 24}" cy="${160 + r * 24}" r="7" fill="#2c2f36" stroke="#5c6070"/>`).join("")).join("")}
      <circle cx="470" cy="250" r="18" fill="#2c2f36" stroke="#6a6e7c"/><line x1="470" y1="250" x2="470" y2="236" stroke="#c9ccd6" stroke-width="3"/>
      ${schild("MIKROWELLE")}
    `, `<linearGradient id="gehaeuse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4d55"/><stop offset="1" stop-color="#26282e"/></linearGradient>
        <linearGradient id="platte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3026"/><stop offset="1" stop-color="#1a150f"/></linearGradient>
        <radialGradient id="innen" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#ffd48a"/><stop offset=".55" stop-color="#c07a2c"/><stop offset="1" stop-color="#3a2108"/></radialGradient>
        <linearGradient id="scheibe" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>`),

  infrared: () => rahmen(`
      <rect width="640" height="360" fill="#0c0f16"/>
      <path d="M210 300 C 200 330 230 360 260 360 H 390 C 420 360 440 330 430 300Z" fill="#20242d"/>
      <rect x="150" y="40" width="340" height="262" rx="22" fill="url(#kamera)" stroke="#4b5263"/>
      <rect x="172" y="62" width="296" height="200" rx="8" fill="url(#waermeGrund)"/>
      <g>
        <ellipse cx="300" cy="232" rx="74" ry="10" fill="#3a2a7a"/>
        <path d="M250 140 h96 v76 q0 18 -18 18 h-60 q-18 0 -18 -18Z" fill="url(#tasse)"/>
        <path d="M346 156 q30 0 30 24 q0 24 -30 24" fill="none" stroke="#d2432f" stroke-width="10"/>
        <ellipse cx="298" cy="142" rx="48" ry="8" fill="#fff6c0"/>
        <g fill="none" stroke="#ff9a3c" stroke-width="7" stroke-linecap="round" opacity=".65" filter="url(#weich)">
          <path d="M276 126 c -10 -16 10 -24 0 -44"/><path d="M302 126 c -10 -16 10 -24 0 -44"/><path d="M326 126 c -10 -16 10 -24 0 -44"/>
        </g>
        <path d="M172 262 V 196 C 196 180 214 200 222 226 L 230 262Z" fill="url(#handWarm)"/>
      </g>
      <g stroke="#fff" stroke-width="1.6"><line x1="300" y1="170" x2="300" y2="200"/><line x1="285" y1="185" x2="315" y2="185"/></g>
      <text x="316" y="178" font-family="DM Mono, monospace" font-size="13" fill="#fff">62 °C</text>
      <rect x="448" y="76" width="10" height="172" rx="2" fill="url(#skala)"/>
      <text x="436" y="88" text-anchor="end" font-family="DM Mono, monospace" font-size="11" fill="#fff">warm</text>
      <text x="436" y="246" text-anchor="end" font-family="DM Mono, monospace" font-size="11" fill="#fff">kalt</text>
      <circle cx="198" cy="282" r="6" fill="#ff5a3c"/><rect x="420" y="276" width="48" height="12" rx="6" fill="#3a4050"/>
      ${schild("WÄRMEBILDKAMERA")}
    `, `<linearGradient id="kamera" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b414f"/><stop offset="1" stop-color="#1b1f28"/></linearGradient>
        <linearGradient id="waermeGrund" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#140a3a"/><stop offset=".6" stop-color="#1e1460"/><stop offset="1" stop-color="#2a1a70"/></linearGradient>
        <radialGradient id="tasse" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#fff3a0"/><stop offset=".35" stop-color="#ffb02e"/><stop offset=".75" stop-color="#e0442a"/><stop offset="1" stop-color="#7a1f6a"/></radialGradient>
        <linearGradient id="handWarm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffa53a"/><stop offset="1" stop-color="#c22d55"/></linearGradient>
        <linearGradient id="skala" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c0"/><stop offset=".3" stop-color="#ffa53a"/><stop offset=".6" stop-color="#c22d55"/><stop offset="1" stop-color="#1e1460"/></linearGradient>`),

  visible: () => {
    const farben = ["#f25a4e", "#ff9b52", "#ffe06a", "#5fd474", "#39b8ea", "#4a62ff", "#7a4bf2"];
    const bogen = farben.map((f, i) => `<path d="M ${320 - (236 - i * 9)} 330 A ${236 - i * 9} ${236 - i * 9} 0 0 1 ${320 + (236 - i * 9)} 330" fill="none" stroke="${f}" stroke-width="9" opacity=".78"/>`).join("");
    let regen = "";
    for (let i = 0; i < 70; i++) { const x = 330 + (i * 47) % 300, y = 20 + (i * 83) % 240; regen += `<line x1="${x}" y1="${y}" x2="${x - 4}" y2="${y + 14}"/>`; }
    return rahmen(`
      <rect width="640" height="360" fill="url(#abend)"/>
      <path d="M340 0 H640 V150 C 560 170 520 120 450 140 C 400 150 360 110 340 80Z" fill="#26304a" opacity=".85"/>
      <g stroke="#b9c8e8" stroke-width="1.2" opacity=".35">${regen}</g>
      <g filter="url(#weich)">${bogen}</g>
      <g opacity=".35" filter="url(#glow)">${bogen}</g>
      <circle cx="70" cy="70" r="60" fill="#ffe3a0" opacity=".25" filter="url(#glow)"/>
      <path d="M0 292 Q 120 262 240 282 T 480 276 T 640 284 V360 H0Z" fill="#17301f"/>
      <path d="M0 318 Q 160 296 320 312 T 640 306 V360 H0Z" fill="#0e1f14"/>
      <g fill="#09140d"><circle cx="520" cy="292" r="16"/><rect x="518" y="298" width="4" height="18"/><circle cx="548" cy="298" r="11"/></g>
      <g transform="translate(430 268)" fill="#0a0f14"><circle cx="0" cy="0" r="7"/><rect x="-6" y="6" width="12" height="26" rx="5"/></g>
      ${schild("REGENBOGEN")}
    `, `<linearGradient id="abend" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2b4d"/><stop offset=".7" stop-color="#4a5f88"/><stop offset="1" stop-color="#c9a77a"/></linearGradient>`);
  },

  ultraviolet: () => {
    let strahlen = "";
    for (let i = 0; i < 6; i++) strahlen += `<line x1="${120 + i * 8}" y1="${100 + i * 4}" x2="${300 + i * 52}" y2="${250 + (i % 2) * 18}"/>`;
    return rahmen(`
      <rect width="640" height="360" fill="url(#mittag)"/>
      <circle cx="110" cy="80" r="70" fill="#fff2c0" opacity=".45" filter="url(#glow)"/>
      <circle cx="110" cy="80" r="40" fill="#fff6d8"/>
      <g stroke="hsl(272 80% 78%)" stroke-width="2" stroke-dasharray="6 7" opacity=".85">${strahlen}</g>
      <text x="380" y="190" font-family="DM Mono, monospace" font-size="13" fill="#efe6ff">UV – unsichtbar</text>
      <rect y="210" width="640" height="34" fill="#2f6f8f"/>
      <rect y="214" width="640" height="3" fill="#bfe6ff" opacity=".4"/>
      <path d="M0 238 H640 V360 H0Z" fill="url(#sand)"/>
      <path d="M380 96 L 470 300" stroke="#e9e2d0" stroke-width="5"/>
      <path d="M330 120 Q 410 40 520 92 Z" fill="#d9483a"/><path d="M330 120 Q 380 84 410 70 L 420 104Z" fill="#f0ead9"/>
      <rect x="150" y="262" width="260" height="56" rx="4" fill="#3e7fb8" transform="skewX(-14)"/>
      <rect x="150" y="276" width="260" height="10" fill="#f0ead9" transform="skewX(-14)" opacity=".8"/>
      <g transform="translate(470 196) rotate(10)">
        <rect x="0" y="16" width="44" height="88" rx="10" fill="#ffffff"/><rect x="0" y="16" width="44" height="88" rx="10" fill="url(#flasche)"/>
        <rect x="10" y="0" width="24" height="20" rx="4" fill="#f07c2a"/>
        <rect x="5" y="46" width="34" height="34" rx="4" fill="#f07c2a"/>
        <text x="22" y="61" text-anchor="middle" font-family="DM Mono, monospace" font-size="9" fill="#fff">LSF</text>
        <text x="22" y="75" text-anchor="middle" font-family="DM Mono, monospace" font-size="13" font-weight="500" fill="#fff">50</text>
      </g>
      <g transform="translate(250 268)" fill="#151a24"><ellipse cx="0" cy="0" rx="20" ry="13"/><ellipse cx="46" cy="0" rx="20" ry="13"/><rect x="18" y="-4" width="12" height="4"/></g>
      ${schild("SONNENCREME · LSF 50")}
    `, `<linearGradient id="mittag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4c86"/><stop offset="1" stop-color="#8fb6dc"/></linearGradient>
        <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a87a"/><stop offset="1" stop-color="#7d6444"/></linearGradient>
        <linearGradient id="flasche" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".4" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>`);
  },

  xray: () => {
    // Skelett: je Strahl Basis (Handwurzel), Grundgelenk, Mittel-, Endgelenk, Spitze
    const strahlen = [
      [[296, 246], [264, 210], [242, 184], [226, 164]],                 // Daumen, seitlich abgespreizt
      [[306, 234], [292, 160], [285, 118], [281, 92], [279, 74]],        // Zeigefinger
      [[320, 232], [318, 154], [316, 106], [315, 78], [314, 58]],        // Mittelfinger
      [[334, 234], [343, 160], [349, 118], [352, 92], [354, 74]],        // Ringfinger
      [[346, 240], [366, 174], [375, 142], [380, 120], [383, 104]]       // kleiner Finger
    ];
    const knochen = (a, b, d, luecke = 3) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      const ux = dx / l, uy = dy / l;
      return `<line x1="${a[0] + ux * luecke}" y1="${a[1] + uy * luecke}" x2="${b[0] - ux * luecke}" y2="${b[1] - uy * luecke}" stroke="url(#knochen)" stroke-width="${d}" stroke-linecap="round"/>`;
    };
    // Weichteile aus demselben Skelett: breite Linien über die Knochen, an der Spitze etwas länger
    let weich = `<polygon points="276,262 282,170 300,146 330,142 358,150 382,176 374,250 356,290 300,292"/><polygon points="282,330 284,270 364,272 360,330"/>`;
    strahlen.forEach((s, i) => {
      const [p, q] = [s[s.length - 2], s[s.length - 1]];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const spitze = [q[0] + (q[0] - p[0]) / l * 9, q[1] + (q[1] - p[1]) / l * 9];
      const punkte = [...s.slice(i === 0 ? 0 : 1), spitze].map(x => x.join(",")).join(" ");
      weich += `<polyline points="${punkte}" fill="none" stroke-width="${i === 0 ? 30 : i === 4 ? 24 : 27}" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    let hand = knochen([300, 330], [302, 268], 18, 0) + knochen([342, 330], [338, 270], 13, 0);
    [[300, 258], [318, 254], [336, 258], [306, 242], [322, 240], [340, 246], [292, 252]].forEach(([x, y]) => hand += `<ellipse cx="${x}" cy="${y}" rx="8.5" ry="7.5" fill="url(#knochen)"/>`);
    strahlen.forEach((s, i) => {
      const dicke = i === 0 ? [11, 9.5, 8] : [10, 9, 8, 7];
      for (let j = 0; j < s.length - 1; j++) hand += knochen(s[j], s[j + 1], dicke[j], j === 0 ? 6 : 3);
    });
    return rahmen(`
      <rect width="640" height="360" fill="#0b1018"/>
      <rect x="150" y="18" width="340" height="324" rx="10" fill="#2a2f3a"/>
      <rect x="164" y="32" width="312" height="296" rx="4" fill="#e9f2ff" filter="url(#glow)" opacity=".7"/>
      <rect x="164" y="32" width="312" height="296" rx="4" fill="url(#film)"/>
      <g clip-path="url(#filmRand)">
        <g fill="#9fb8dc" stroke="#9fb8dc" opacity=".2">${weich}</g>
        <g opacity=".95">${hand}</g>
      </g>
      <rect x="164" y="32" width="312" height="296" rx="4" fill="url(#leuchtGlanz)"/>
      <text x="460" y="54" text-anchor="end" font-family="DM Mono, monospace" font-size="12" fill="#9fb8dc">R</text>
      ${schild("RÖNTGENBILD")}
    `, `<radialGradient id="film" cx="50%" cy="55%" r="70%"><stop offset="0" stop-color="#1d2c44"/><stop offset="1" stop-color="#070b14"/></radialGradient>
        <clipPath id="filmRand"><rect x="164" y="32" width="312" height="296" rx="4"/></clipPath>
        <linearGradient id="knochen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f8ff"/><stop offset="1" stop-color="#a9c0e2"/></linearGradient>
        <linearGradient id="leuchtGlanz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>`);
  },

  gamma: () => rahmen(`
      <rect width="640" height="360" fill="url(#raum)"/>
      <rect y="300" width="640" height="60" fill="#0e1a1e"/>
      <g transform="translate(560 70)">
        <path d="M0 -30 L 30 22 L -30 22Z" fill="#f2c230" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="0" cy="6" r="3.4" fill="#1a1a1a"/>
        ${[0, 120, 240].map(a => `<path d="M0 6 L ${Math.cos((a - 90 - 30) * Math.PI / 180) * 14} ${6 + Math.sin((a - 90 - 30) * Math.PI / 180) * 14} A 14 14 0 0 1 ${Math.cos((a - 90 + 30) * Math.PI / 180) * 14} ${6 + Math.sin((a - 90 + 30) * Math.PI / 180) * 14} Z" fill="#1a1a1a" transform="rotate(0)"/>`).join("")}
      </g>
      <path d="M170 300 V 120 C 170 60 220 30 300 30 H 330 V 110 H 300 C 270 110 250 126 250 150 V 300Z" fill="url(#geraet)" stroke="#6b7c86"/>
      <rect x="290" y="96" width="70" height="40" rx="8" fill="#c9d3d8"/>
      <path d="M312 136 L 340 136 L 334 214 L 318 214Z" fill="hsl(326 80% 70%)" opacity=".35" filter="url(#weich)"/>
      <line x1="326" y1="136" x2="326" y2="214" stroke="hsl(326 90% 82%)" stroke-width="3" filter="url(#weich)"/>
      <circle cx="326" cy="214" r="14" fill="hsl(326 90% 70%)" opacity=".6" filter="url(#glow)"/>
      <rect x="200" y="226" width="340" height="16" rx="6" fill="#d7dde0"/>
      <rect x="250" y="242" width="40" height="58" fill="#7d8a90"/>
      <path d="M220 226 C 220 206 250 200 280 204 L 440 206 C 470 206 486 212 486 226Z" fill="#5b7b8c"/>
      <circle cx="504" cy="212" r="16" fill="#c79a7e"/>
      ${schild("STRAHLENTHERAPIE")}
    `, `<linearGradient id="raum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f2428"/><stop offset="1" stop-color="#16323a"/></linearGradient>
        <linearGradient id="geraet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfd8dc"/><stop offset="1" stop-color="#8c9ba2"/></linearGradient>`)
};

// Erklärbilder für die Stolpersteine (280 × 120)
function erklaerBild(nr) {
  const t = (x, y, s, a = "middle", f = "#c9d3ea") => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="DM Mono, monospace" font-size="11" fill="${f}">${s}</text>`;
  const welle = (y, n, farbe) => { let d = `M20 ${y}`; for (let x = 0; x <= 180; x += 2) d += ` L ${20 + x} ${y - Math.sin(x / 180 * n * Math.PI * 2) * 12}`; return `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="2"/>`; };
  const mini = (y, h = 18) => { let s = ""; for (let i = 0; i < 240; i += 2) { const p = P_MIN + i / 240 * 18; s += `<rect x="${20 + i}" y="${y}" width="2.4" height="${h}" fill="${farbeBei(p)}"/>`; } return s; };
  const bilder = [
    () => welle(34, 4, "#84e4dd") + welle(84, 8, "#ffbd86") + `<line x1="200" y1="14" x2="200" y2="106" stroke="#fff" stroke-dasharray="3 3"/>` + t(212, 56, "beide", "start", "#fff") + t(212, 70, "gleich-", "start", "#fff") + t(212, 84, "zeitig", "start", "#fff"),
    () => mini(44, 24) + `<path d="M50 40 v-14 M 177 40 v-14" stroke="#fff"/>` + t(50, 20, "Radio") + t(177, 20, "Licht") + t(140, 92, "ein Band, eine Art Welle"),
    () => ["Energie je Photon", "Intensität", "Dauer"].map((s, i) => `<rect x="${12 + i * 88}" y="40" width="80" height="34" rx="6" fill="none" stroke="#9fb0d0"/>` + t(52 + i * 88, 61, s.length > 10 ? s.split(" ")[0] : s)).join("") + t(140, 100, "Die Wirkung hängt von mehreren Dingen ab"),
    () => `<line x1="20" y1="70" x2="260" y2="70" stroke="#5d6b88"/>` + `<circle cx="60" cy="70" r="4" fill="hsl(204 70% 72%)"/><circle cx="220" cy="70" r="12" fill="hsl(214 70% 80%)"/>` + t(60, 52, "Handy") + t(60, 96, "≈ 0,00001 eV") + t(220, 44, "Röntgen") + t(220, 100, "≈ 10 000 eV"),
    () => `<line x1="34" y1="80" x2="82" y2="92" stroke="#704426" stroke-width="7" stroke-linecap="round"/><path d="M58 26 C 68 42 78 52 76 68 C 75 79 68 84 58 84 C 48 84 41 79 40 68 C 38 54 47 46 50 38 C 51 44 53 46 58 26 Z" fill="#e85626"/><path d="M58 42 C 66 53 71 61 69 71 C 68 79 64 82 58 82 C 52 82 48 79 47 71 C 45 61 52 53 58 42 Z" fill="#ff9933"/><path d="M58 58 C 63 65 65 71 63 77 C 62 80 60 81 58 81 C 56 81 54 80 53 77 C 51 71 53 65 58 58 Z" fill="#ffe27a"/><line x1="32" y1="92" x2="84" y2="80" stroke="#965d35" stroke-width="7" stroke-linecap="round"/>` + [0, 1, 2].map(i => `<path d="M100 ${52 + i * 14} q 10 -8 20 0 t 20 0 t 20 0 t 20 0 t 20 0" fill="none" stroke="hsl(14 80% 70%)" stroke-width="2"/>`).join("") + `<path d="M220 50 c 20 0 30 20 20 46 h-24Z" fill="#c48f6e"/>` + t(140, 110, "Infrarot – ohne Berührung"),
    () => mini(40, 24) + `<rect x="179" y="36" width="21" height="32" fill="none" stroke="#fff"/>` + t(189.5, 26, "UV", "middle", "#fff") + t(140, 96, "kürzer als Violett – für uns unsichtbar")
  ];
  return `<svg viewBox="0 0 280 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${bilder[nr]()}</svg>`;
}
