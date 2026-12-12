// Les deux nappes de points sont une illustration mathématique du portfolio.
const canvas = document.querySelector(".waves");
const context = canvas.getContext("2d");
const art = canvas.parentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let width, height, leftEdge, rightEdge;
let visible = false;
let frame;
let lastDraw = 0;
let phase = 0;

function resizePlot() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = art.clientWidth;
  height = art.clientHeight;
  leftEdge = canvas.offsetLeft;
  rightEdge = leftEdge + canvas.clientWidth;
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, -leftEdge * ratio, 0);
  drawPlot();
}

function dot(x, y, radius, color) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
}

// La position de la crête et l’écartement des points varient avec la profondeur.
function wave(x, depth, right) {
  const drift = Math.sin(phase + depth * 2.4) * .026;
  const center = (right ? .98 - depth * .23 : .085 + depth * .19) + drift;
  const spread = .205 + .035 * depth;
  const bell = Math.exp(-(((x - center) / spread) ** 2));
  const amplitude = right ? .76 - .28 * depth : .47 - .13 * depth;
  return .93 + .14 * depth - bell * amplitude + .03 * Math.sin(phase + x * 7 + depth * 4);
}

function drawField(right) {
  const rows = width > 500 ? 39 : 27;
  const spacing = Math.max(4.5, width / 94);
  const xStart = right ? width * .63 : leftEdge;
  const xEnd = right ? rightEdge : width * .37;
  const radius = Math.max(1.03, width * .00245);
  for (let row = 0; row <= rows; row++) {
    const depth = row / rows;
    const shift = spacing * ((row * .36 + .6 * Math.sin(phase + depth * 3)) % 1);
    context.fillStyle = "rgb(24 79 183 / " + (.24 + .68 * depth) + ")";
    context.beginPath();
    for (let px = xStart + shift; px < xEnd; px += spacing) {
      const x = px / width;
      const y = wave(x, depth, right);
      const fade = Math.min(1, (Math.abs(x - .5) - .125) / .16);
      const size = radius * (.42 + depth * .7) * fade;
      if (size < .24 || y > 1.01) continue;
      context.moveTo(px + size, y * height);
      context.arc(px, y * height, size, 0, Math.PI * 2);
    }
    context.fill();
  }
}

function drawOrbit() {
  const tilt = -.39;
  const radiusX = width * .495;
  const radiusY = height * .305;
  context.save();
  context.translate(width * .51, height * .58);
  context.rotate(tilt);
  context.strokeStyle = "rgba(25, 70, 156, .5)";
  context.lineWidth = 1;
  context.beginPath();
  context.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
  context.stroke();
  for (const angle of [-.65, 3.74, .94]) {
    const t = angle + .1 * Math.sin(phase + angle);
    const x = radiusX * Math.cos(t);
    const y = radiusY * Math.sin(t);
    dot(x, y, width * .014, "#fff");
    dot(x, y, width * .0105, "#ed4236");
  }
  context.restore();
}

function drawPlot() {
  if (!width || !height) return;
  context.clearRect(leftEdge, 0, canvas.clientWidth, height);
  drawField(false);
  drawField(true);
  drawOrbit();

  // La zone réservée au portrait laisse visibles les détails des cheveux et de la chemise.
  context.save();
  context.translate(width * .5, height * .54);
  context.scale(width * .245, height * .6);
  const fade = context.createRadialGradient(0, 0, .83, 0, 0, 1.05);
  fade.addColorStop(0, "#fff");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = fade;
  context.fillRect(-1.1, -1.1, 2.2, 2.2);
  context.restore();
}

function tick(time) {
  if (time - lastDraw >= 1000 / 30) {
    phase += Math.min(time - lastDraw, 65) * .00048;
    lastDraw = time;
    drawPlot();
  }
  frame = requestAnimationFrame(tick);
}

function syncAnimation() {
  cancelAnimationFrame(frame);
  if (visible && !document.hidden && !reducedMotion.matches) {
    frame = requestAnimationFrame(tick);
  } else {
    drawPlot();
  }
}

resizePlot();
new ResizeObserver(resizePlot).observe(art);
new IntersectionObserver(entries => {
  visible = entries[0].isIntersecting;
  syncAnimation();
}).observe(art);
reducedMotion.addEventListener("change", syncAnimation);
document.addEventListener("visibilitychange", syncAnimation);
