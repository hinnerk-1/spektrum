"use strict";

const lightSpeed=299792458;
const planckEv=4.135667696e-15;
const fAt=position=>10**position;
const lambdaAt=position=>lightSpeed/fAt(position);
const exponentAt=lambda=>Math.log10(lightSpeed/lambda);

const areas = [
  { id:"radio", name:"Radiowellen", start:3, point:8, title:"Radioempfang", text:"Eine Sendeantenne strahlt Radiowellen ab. Die Empfangsantenne wandelt einen kleinen Teil der Welle in ein elektrisches Signal um." },
  { id:"microwave", name:"Mikrowellen", start:Math.log10(3e8), point:Math.log10(2.45e9), title:"Mikrowellenherd", text:"Im Herd nehmen vor allem Wassermoleküle Energie aus dem wechselnden elektrischen Feld der Mikrowellen auf. Dadurch erwärmt sich das Essen." },
  { id:"infrared", name:"Infrarot", start:Math.log10(3e11), point:exponentAt(10e-6), title:"Wärmebildkamera", text:"Warme Körper senden Infrarotstrahlung aus. Die Kamera misst sie und zeigt die Messwerte in sichtbaren Falschfarben." },
  { id:"visible", name:"Sichtbares Licht", start:exponentAt(750e-9), point:exponentAt(550e-9), title:"Regenbogen", text:"Wassertropfen lenken Licht je nach Wellenlänge unterschiedlich stark ab. Deshalb sehen wir verschiedene Farben im Bogen." },
  { id:"ultraviolet", name:"Ultraviolett", start:exponentAt(380e-9), point:exponentAt(320e-9), title:"Sonne und UV", text:"Ein Teil der ultravioletten Strahlung der Sonne erreicht die Haut. Sie ist unsichtbar und kann unter anderem Sonnenbrand verursachen." },
  { id:"xray", name:"Röntgenstrahlung", start:exponentAt(10e-9), point:exponentAt(.05e-9), title:"Röntgenaufnahme", text:"Knochen schwächen Röntgenstrahlung stärker ab als viele weiche Gewebe. Auf der Aufnahme werden diese Unterschiede sichtbar." },
  { id:"gamma", name:"Gammastrahlung", start:exponentAt(.01e-9), point:exponentAt(.001e-9), title:"Strahlentherapie", text:"Bei manchen Verfahren werden energiereiche Gammaquanten gezielt auf Tumorgewebe gerichtet. In der Medizin kommen je nach Verfahren auch andere Strahlungsarten zum Einsatz." }
];

const scales = {
  wavelength:{unit:"Meter (m)",value:lambdaAt,short:"m",ticks:[4,1,-2,-5,-8,-11],position:power=>exponentAt(10**power)},
  frequency:{unit:"Hertz (Hz)",value:fAt,short:"Hz",ticks:[3,6,9,12,15,18,21],position:power=>power},
  energy:{unit:"Elektronenvolt (eV)",value:position=>planckEv*fAt(position),short:"eV",ticks:[-10,-7,-4,-1,2,5],position:power=>Math.log10(10**power/planckEv)}
};
const layerNotes = {
  ion:"Blau: Photonenenergie unter 10 eV. Rosa: darüber. Die Grenze ist ein Beispiel. Ob ein Photon ionisieren kann, hängt davon ab, auf welchen Stoff es trifft.",
  air:"Helle Bereiche markieren grobe Durchlassfenster für sichtbares Licht, manche Radiowellen und Teile des Infrarots. Wie viel ankommt, hängt auch von Wetter, Höhe und Wellenlänge ab."
};
const myths = [
  ["Eine höhere Frequenz macht Licht im Vakuum schneller.","Mehr Schwingungen","↔","gleicher Weg","Bei höherer Frequenz liegen die Wellenberge enger zusammen. Im Versuch kommen beide Signale gleichzeitig an."],
  ["Licht und Radiowellen sind etwas völlig Verschiedenes.","Radio","↔","Licht","Beides sind elektromagnetische Wellen. Sie unterscheiden sich in Wellenlänge, Frequenz und Energie pro Photon."],
  ["Alle elektromagnetische Strahlung ist gleich gefährlich.","Photonenenergie","+","Einwirkung","Die Wirkung hängt unter anderem von der Photonenenergie, der Intensität und der Einwirkdauer ab."],
  ["Handys senden die gleiche Strahlung wie ein Röntgengerät.","Funk","≠","Röntgen","Mobilfunk verwendet Funkwellen. Ihre Photonen haben deutlich weniger Energie als Röntgenphotonen."],
  ["Warme Körper geben Wärme nur über Berührung ab.","warme Hand","→","Infrarot","Warme Körper geben auch elektromagnetische Strahlung ab. Wärmebildkameras machen einen Teil davon sichtbar."],
  ["Ultraviolett ist einfach besonders violettes Licht.","Violett","|","UV","Ultraviolett hat kürzere Wellenlängen als das sichtbare Violett. Das menschliche Auge nimmt es normalerweise nicht wahr."]
];
const questions = [
  {prompt:"Welche Strahlung nutzt eine Wärmebildkamera?",choices:["Radiowellen","Infrarot","Röntgenstrahlung"],answer:1,feedback:"Warme Körper strahlen im Infrarotbereich. Die Kamera übersetzt diese Messwerte in sichtbare Farben."},
  {prompt:"Was passiert mit der Frequenz, wenn die Wellenlänge kürzer wird?",choices:["Sie sinkt","Sie bleibt gleich","Sie steigt"],answer:2,feedback:"Im Vakuum gilt λ = c / f. Kürzere Wellenlänge bedeutet höhere Frequenz."},
  {prompt:"Welcher Bereich liegt zwischen Infrarot und Ultraviolett?",choices:["Sichtbares Licht","Mikrowellen","Gammastrahlung"],answer:0,feedback:"Infrarot hat längere und Ultraviolett kürzere Wellenlängen als sichtbares Licht."},
  {prompt:"Wie ändert sich die Energie eines Photons, wenn sich seine Frequenz verdoppelt?",choices:["Sie halbiert sich","Sie verdoppelt sich","Sie bleibt gleich"],answer:1,feedback:"Die Energie pro Photon ist proportional zur Frequenz. Es gilt E = h · f."}
];

const byId=id=>document.getElementById(id);
const slider=byId("position");
const visible=byId("visible");
const areaSelect=byId("area-select");
const bandWrap=byId("band-wrap");
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
const formatter=new Intl.NumberFormat("de-DE",{maximumSignificantDigits:3});
let scale="wavelength";
let currentArea;
let questionIndex=0;
let solved=false;
let animationId;
let dragging=false;
let phase=0;
let waveFrame;
let waveColor;
const propagate=byId("propagate");

function paintWave() {
  drawWave(byId("wave"), Number(slider.value), waveColor, Number(byId("tilt").value), phase);
}

function pauseWave() {
  cancelAnimationFrame(waveFrame);
  waveFrame=null;
  propagate.textContent=reduceMotion.matches ? "Viertelwelle weiter" : "Welle bewegen";
}

propagate.onclick=()=>{
  if(waveFrame) return pauseWave();
  if(phase===1) phase=0;
  if(reduceMotion.matches) {
    phase=Math.min(1,phase+.25);
    paintWave();
    return;
  }
  const start=performance.now()-phase*4800;
  propagate.textContent="Pause";
  function move(now) {
    phase=Math.min(1,(now-start)/4800);
    paintWave();
    if(phase<1) waveFrame=requestAnimationFrame(move);
    else pauseWave();
  }
  waveFrame=requestAnimationFrame(move);
};
reduceMotion.addEventListener("change",pauseWave);
pauseWave();


function superscript(exponent) {
  const signs={"-":"⁻","0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹"};
  return String(exponent).split("").map(character=>signs[character]).join("");
}
function reading(value,unit) {
  const exponent=Math.floor(Math.log10(value));
  if(exponent>=-2 && exponent<=3) return formatter.format(value)+" "+unit;
  return formatter.format(value/10**exponent)+" × 10"+superscript(exponent)+" "+unit;
}
function wavelengthReading(value) {
  if(value>=1) return reading(value,"m");
  if(value>=.01) return reading(value*100,"cm");
  if(value>=.001) return reading(value*1000,"mm");
  if(value>=1e-6) return reading(value*1e6,"µm");
  if(value>=1e-9) return reading(value*1e9,"nm");
  return reading(value*1e12,"pm");
}
function frequencyReading(value) {
  if(value>=1e15) return reading(value,"Hz");
  if(value>=1e12) return reading(value/1e12,"THz");
  if(value>=1e9) return reading(value/1e9,"GHz");
  if(value>=1e6) return reading(value/1e6,"MHz");
  return reading(value/1e3,"kHz");
}
function energyReading(value) {
  if(value>=1e6) return reading(value/1e6,"MeV");
  if(value>=1e3) return reading(value/1e3,"keV");
  return reading(value,"eV");
}

function updateTicks(){
  const nodes=byId("ticks");
  nodes.replaceChildren();
  const active=scales[scale];
  for(const power of active.ticks) {
    const tick=document.createElement("span");
    tick.className="tick";
    const position=active.position(power);
    tick.style.left=(position-3)/18*100+"%";
    if(position===3) tick.classList.add("start");
    if(position===21) tick.classList.add("end");
    tick.textContent="10"+superscript(power);
    nodes.append(tick);
  }
  byId("scale-unit").textContent=active.unit;
}

function render(){
  const position=Number(slider.value);
  const wavelength=lambdaAt(position);
  const frequency=fAt(position);
  const energy=planckEv*frequency;
  const area=areas.findLast(area=>position>=area.start);
  const nm=wavelength*1e9;
  const color=area.id==="visible" ? lightColor(nm) : plotColors[area.id];
  const layer=byId("layer").value;
  const angle=Number(byId("tilt").value);
  byId("angle").textContent=angle+"°";
  document.documentElement.style.setProperty("--electric",color);
  waveColor=color;
  paintWave();
  drawBand(byId("band"),areas,layer,position,lambdaAt);
  byId("cursor").style.left=(position-3)*100/18+"%";
  byId("metric-wavelength").textContent=wavelengthReading(wavelength);
  byId("metric-frequency").textContent=frequencyReading(frequency);
  byId("metric-energy").textContent=energyReading(energy);
  const active=scales[scale];
  slider.setAttribute("aria-valuetext",area.name+", "+reading(active.value(position),active.short));
  byId("layer-note").hidden=!layerNotes[layer];
  byId("layer-note").textContent=layerNotes[layer] || "";
  if (area.id==="visible") {
    visible.value=Math.round(nm);
    showPrism();
  }
  if (currentArea!==area) {
    currentArea=area;
    byId("active-name").textContent=area.name;
    byId("example-title").textContent=area.title;
    byId("example-text").textContent=area.text;
    drawExample(byId("scene"),area.id,area.title);
    areaSelect.value=area.id;
    document.querySelectorAll("[data-area]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.area===area.id)));
  }
}

function setPosition(exponent) {
  slider.value=Math.min(21,Math.max(3,exponent));
  render();
}

function showPrism(progress=1) {

  const nm=Number(visible.value);
  byId("visible-output").textContent=nm+" nm";
  drawPrism(byId("prism"),nm,progress);
}

function animatePrism() {
  cancelAnimationFrame(animationId);
  if(reduceMotion.matches) {
    showPrism();
    return;
  }
  const start=performance.now();
  function frame(now) {
    const progress=Math.min(1,(now-start)/1050);
    showPrism(1-(1-progress)**2);
    if(progress<1) animationId=requestAnimationFrame(frame);
  }
  animationId=requestAnimationFrame(frame);
}

function createAreas(){
  areas.forEach(area=>{
    const button=document.createElement("button");
    button.type="button";
    button.textContent=area.name;
    button.dataset.area=area.id;
    button.style.setProperty("--region",plotColors[area.id]);
    button.addEventListener("click",()=>setPosition(area.point));
    byId("areas").append(button);
    areaSelect.add(new Option(area.name,area.id));
  });
}
function displayQuestion(){
  const question=questions[questionIndex];
  const options=byId("quiz-options");
  solved=false;
  byId("quiz-prompt").textContent=question.prompt;
  byId("quiz-feedback").textContent="";
  byId("quiz-next").hidden=true;
  byId("quiz-next").textContent=questionIndex===questions.length-1 ? "Neu starten" : "Weiter";
  options.replaceChildren();
  question.choices.forEach((value,index)=>{
    const button=document.createElement("button");
    button.type="button";
    button.textContent=value;
    button.addEventListener("click",()=>{
      if(solved) return;
      solved=index===question.answer;
      button.classList.add(solved?"correct":"wrong");
      byId("quiz-feedback").textContent=solved ? "Richtig. "+question.feedback : "Versuch es noch einmal. " + [
        "Suche den Bereich direkt jenseits von Rot.",
        "Stell dir mehr Wellenberge auf derselben Strecke vor.",
        "Suche den schmalen Regenbogen auf dem Band.",
        "Im Produkt h · f bleibt h konstant."
      ][questionIndex];
      byId("quiz-next").hidden=!solved;
      if(solved) options.querySelectorAll("button").forEach(option=>option.setAttribute("aria-disabled","true"));
    });
    options.append(button);
  });
}
function displayMyths(){
  myths.forEach(([claim,left,relation,right,answer])=>{
    const card=document.createElement("details");
    const prompt=document.createElement("summary");
    prompt.textContent=claim;
    const figure=document.createElement("div");
    figure.className="mini";
    [left,relation,right].forEach((value,index)=>{
      const label=document.createElement("span");
      if(index===1) label.className="relation";
      label.textContent=value;
      figure.append(label);
    });
    const text=document.createElement("p");
    text.textContent=answer;
    card.append(prompt,figure,text);
    byId("myths").append(card);
  });
}

function positionFromPointer(event) {
  const rect=bandWrap.getBoundingClientRect();
  setPosition(3+18*(event.clientX-rect.left)/rect.width);
}
bandWrap.addEventListener("pointerdown",event=>{
  if(!event.isPrimary || event.button!==0) return;
  dragging=true;
  bandWrap.setPointerCapture(event.pointerId);
  positionFromPointer(event);
});
bandWrap.addEventListener("pointermove",event=>{
  if(dragging && event.isPrimary) positionFromPointer(event);
});
bandWrap.addEventListener("lostpointercapture",()=>{dragging=false;});
byId("tilt").addEventListener("input",render);
new ResizeObserver(render).observe(byId("wave"));
slider.addEventListener("input",render);
slider.addEventListener("keydown",event=>{
  const delta={ArrowLeft:-.18,ArrowRight:.18,ArrowDown:-.18,ArrowUp:.18,PageDown:-1.8,PageUp:1.8}[event.key];
  if(delta===undefined) return;
  event.preventDefault();
  setPosition(Number(slider.value)+delta*(event.shiftKey ? .1 : 1));
});
byId("layer").addEventListener("change",render);
areaSelect.addEventListener("change",()=>setPosition(areas.find(area=>area.id===areaSelect.value).point));
document.querySelectorAll("[data-scale]").forEach(button=>button.addEventListener("click",()=>{
  scale=button.dataset.scale;
  document.querySelectorAll("[data-scale]").forEach(choice=>choice.setAttribute("aria-pressed",String(choice===button)));
  updateTicks();
  render();
}));
visible.addEventListener("input",()=>{
  cancelAnimationFrame(animationId);
  const wavelength=Number(visible.value);
  const position=Math.min(exponentAt(380e-9)-.00006,Math.max(exponentAt(750e-9)+.00006,exponentAt(wavelength*1e-9)));
  setPosition(position);
  visible.value=wavelength;
  showPrism();
});
byId("prism-play").addEventListener("click",animatePrism);
byId("quiz-next").addEventListener("click",()=>{
  questionIndex=(questionIndex+1)%questions.length;
  displayQuestion();
  byId("quiz-options").querySelector("button")?.focus();
});
createAreas();
updateTicks();
render();
displayQuestion();
displayMyths();
