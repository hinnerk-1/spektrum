"use strict";

// Die Zeitleiste ist auch ohne laufende Animation vollständig bedienbar.
function timeline(draw, duration) {
  const play = document.getElementById("play");
  const time = document.getElementById("time");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let start;
  let frame;
  function paint(value) {
    time.value = value;
    draw(Number(time.value) / 1000);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = null;
    play.textContent = reduced.matches ? "Schritt weiter" : "Abspielen";
    if (+time.value === 1000) play.textContent = "Noch einmal";
  }
  function advance(now) {
    const value = Math.min(1000, (now - start) * 1000 / duration);
    paint(value);
    if (value >= 1000) stop();
    else frame = requestAnimationFrame(advance);
  }
  play.onclick = () => {
    if (frame) return stop();
    if (+time.value === 1000) paint(0);
    if (reduced.matches) {
      paint(+time.value + 125);
      stop();
      return;
    }
    start = performance.now() - duration * time.value / 1000;
    play.textContent = "Pause";
    frame = requestAnimationFrame(advance);
  };
  time.oninput = () => {
    stop();
    paint(time.value);
  };
  reduced.addEventListener("change", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  stop();
  return () => paint(time.value);
}

const experiment = document.getElementById("experiment");
const pen = experiment.getContext("2d");
const observation = document.getElementById("observation");
const modes = document.querySelectorAll("[data-mode]");
let alternate = modes[1].getAttribute("aria-pressed") === "true";

function caption(text, x, y, color, size = 14) {
  pen.fillStyle = color;
  pen.font = "600 " + size + "px 'Instrument Sans', sans-serif";
  pen.textAlign = "center";
  pen.fillText(text, x, y);
}

function dot(x, y, radius, color) {
  pen.beginPath();
  pen.arc(x, y, radius, 0, Math.PI * 2);
  pen.fillStyle = color;
  pen.fill();
}

function explain(message) {
  if (observation.textContent !== message) observation.textContent = message;
  experiment.setAttribute("aria-label", message);
}

const refresh = timeline(progress => {
  const {width, height} = experiment.getBoundingClientRect();
  const ratio = Math.min(3, devicePixelRatio);
  if (experiment.width !== Math.round(width * ratio) || experiment.height !== Math.round(height * ratio)) {
    experiment.width = Math.round(width * ratio);
    experiment.height = Math.round(height * ratio);
  }
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  drawTrial(progress, width, height);
}, 8000);

modes.forEach(button => button.onclick = () => {
  alternate = button.dataset.mode === "1";
  modes.forEach(mode => mode.setAttribute("aria-pressed", String(mode === button)));
  refresh();
});
document.getElementById("reset").onclick = () => {
  const time = document.getElementById("time");
  time.value = 0;
  time.oninput();
};
new ResizeObserver(refresh).observe(experiment);
refresh();

function drawTrial(progress, width, height) {
  pen.fillStyle = "#070a12";
  pen.fillRect(0, 0, width, height);
  const left = 20;
  const length = width - 40;
  const front = length * progress;
  const fontSize = width < 500 ? 12 : 15;
  for (let i = 0; i <= 16; i++) {
    pen.fillStyle = i === 16 ? "#d6e5f9" : "#233248";
    pen.fillRect(left + length * i / 16, 32, 1, height - 58);
  }
  const rows = [
    {label:"A", color:"#84e4dd", cycles:4},
    {label:"B", color:"#ffbd86", cycles:alternate ? 8 : 4}
  ];
  rows.forEach(({label, color, cycles}, index) => {
    const y = height * (index ? .74 : .32);
    caption(label + " · " + cycles + " Wellenlängen bis zum Ziel", width / 2, y - height * .16, color, fontSize);
    pen.fillStyle = "#61708a";
    pen.fillRect(left, y, length, 1);
    pen.beginPath();
    for (let x = 0; x <= front; x++) {
      const field = Math.sin((front - x) / length * cycles * Math.PI * 2);
      pen.lineTo(left + x, y - field * height * .105);
    }
    pen.strokeStyle = color;
    pen.lineWidth = 2.5;
    pen.shadowColor = color;
    pen.shadowBlur = 7;
    pen.stroke();
    dot(left + front, y, 5, color);
    pen.shadowBlur = 0;
  });
  caption("Start", left + 4, height - 8, "#dce6fa", 12);
  caption("Ziel", width - 21, height - 8, "#dce6fa", 12);
  explain(progress === 1 ? "Gleichzeitig am Ziel! Im Vakuum breiten sich beide Signale mit Lichtgeschwindigkeit aus."
    : alternate ? "B schwingt doppelt so oft wie A. Vergleiche die beiden hellen Punkte an der Spitze."
    : "A und B haben die gleiche Frequenz. Halte an und verdopple die Frequenz von B.");
}
