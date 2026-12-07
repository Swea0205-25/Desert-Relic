const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const relicStatus = document.querySelector("#relic-count b");
const gameMessage = document.querySelector("#game-message");

const scene = { width: 960, height: 490 };
const player = { x: 155, y: 380, speed: 190 };
const relic = { x: 775, y: 359, collected: false };
const keys = new Set();
let previousTime = 0;

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(
    canvas.width / scene.width,
    0,
    0,
    canvas.height / scene.height,
    0,
    0,
  );
}

function drawBackground() {
  const sky = context.createLinearGradient(0, 0, 0, scene.height);
  sky.addColorStop(0, "#eebd83");
  sky.addColorStop(0.52, "#f5d6a5");
  sky.addColorStop(1, "#eab978");
  context.fillStyle = sky;
  context.fillRect(0, 0, scene.width, scene.height);

  context.fillStyle = "rgba(255, 239, 192, 0.78)";
  context.beginPath();
  context.arc(716, 128, 45, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "rgba(255, 247, 215, 0.16)";
  context.beginPath();
  context.arc(716, 128, 67, 0, Math.PI * 2);
  context.fill();

  drawDune("#d9a46e", 240, 42, 0.1);
  drawDune("#d39b66", 300, 54, 2.3);
  drawDune("#c88b58", 366, 45, 4.2);

  const ground = context.createLinearGradient(0, 340, 0, scene.height);
  ground.addColorStop(0, "#d5a06a");
  ground.addColorStop(1, "#bf8050");
  context.fillStyle = ground;
  context.fillRect(0, 340, scene.width, scene.height - 340);
  drawSandRipples();
}

function drawDune(color, baseY, amplitude, phase) {
  context.beginPath();
  context.moveTo(0, scene.height);
  context.lineTo(0, baseY);
  for (let x = 0; x <= scene.width; x += 12) {
    const y =
      baseY +
      Math.sin(x / 133 + phase) * amplitude +
      Math.sin(x / 57 + phase * 1.7) * (amplitude * 0.16);
    context.lineTo(x, y);
  }
  context.lineTo(scene.width, scene.height);
  context.closePath();
  context.fillStyle = color;
  context.fill();
}

function drawSandRipples() {
  context.save();
  context.lineWidth = 1;
  for (let index = 0; index < 19; index += 1) {
    const x = (index * 173 + 28) % scene.width;
    const y = 365 + ((index * 61) % 115);
    context.strokeStyle = `rgba(255, 224, 172, ${0.12 + (index % 3) * 0.035})`;
    context.beginPath();
    context.moveTo(x, y);
    context.quadraticCurveTo(x + 24, y - 5, x + 49, y);
    context.stroke();
  }
  context.restore();
}

function drawRuin() {
  context.save();
  context.fillStyle = "rgba(108, 65, 39, 0.16)";
  context.beginPath();
  context.ellipse(778, 356, 102, 14, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#9c6544";
  context.fillRect(673, 251, 195, 91);
  context.fillStyle = "#b47a51";
  context.fillRect(689, 225, 160, 117);
  context.fillStyle = "#c18a5c";
  context.fillRect(682, 217, 174, 13);
  context.fillRect(672, 244, 194, 11);

  context.fillStyle = "#76503b";
  context.fillRect(705, 270, 15, 72);
  context.fillRect(765, 270, 15, 72);
  context.fillRect(825, 270, 15, 72);
  context.fillRect(781, 288, 33, 54);

  context.fillStyle = "#83553a";
  context.beginPath();
  context.moveTo(704, 270);
  context.quadraticCurveTo(712, 249, 720, 270);
  context.fill();
  context.beginPath();
  context.moveTo(764, 270);
  context.quadraticCurveTo(772, 249, 780, 270);
  context.fill();
  context.beginPath();
  context.moveTo(824, 270);
  context.quadraticCurveTo(832, 249, 840, 270);
  context.fill();

  context.fillStyle = "rgba(244, 202, 142, 0.27)";
  context.fillRect(692, 231, 154, 4);
  context.restore();
}

function drawRelic(time) {
  if (relic.collected) return;

  const pulse = 1 + Math.sin(time / 330) * 0.09;
  context.save();
  context.translate(relic.x, relic.y);
  context.scale(pulse, pulse);

  context.fillStyle = "rgba(255, 226, 150, 0.27)";
  context.beginPath();
  context.arc(0, 0, 22 + Math.sin(time / 250) * 2, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#72503a";
  context.beginPath();
  context.ellipse(0, 11, 12, 4, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#f4d68f";
  context.strokeStyle = "#a36a38";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(0, -13);
  context.lineTo(10, -3);
  context.lineTo(0, 7);
  context.lineTo(-10, -3);
  context.closePath();
  context.fill();
  context.stroke();

  context.fillStyle = "#ba8148";
  context.beginPath();
  context.arc(0, -3, 3, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawPlayer() {
  context.save();
  context.translate(player.x, player.y);

  context.fillStyle = "rgba(86, 54, 34, 0.23)";
  context.beginPath();
  context.ellipse(0, 12, 13, 5, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#604333";
  context.lineWidth = 4;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(-4, 4);
  context.lineTo(-6, 12);
  context.moveTo(4, 4);
  context.lineTo(6, 12);
  context.stroke();

  context.fillStyle = "#f0e2c6";
  context.beginPath();
  context.ellipse(0, -1, 8, 11, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#aa6042";
  context.beginPath();
  context.arc(0, -12, 6, 0, Math.PI * 2);
  context.fill();
  context.fillRect(-8, -14, 16, 3);

  context.strokeStyle = "#815640";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(7, -3);
  context.lineTo(11, 4);
  context.stroke();
  context.restore();
}

function update(delta) {
  let dx = 0;
  let dy = 0;

  if (keys.has("arrowleft") || keys.has("a")) dx -= 1;
  if (keys.has("arrowright") || keys.has("d")) dx += 1;
  if (keys.has("arrowup") || keys.has("w")) dy -= 1;
  if (keys.has("arrowdown") || keys.has("s")) dy += 1;

  if (dx !== 0 || dy !== 0) {
    const length = Math.hypot(dx, dy);
    player.x += (dx / length) * player.speed * delta;
    player.y += (dy / length) * player.speed * delta;
  }

  player.x = Math.max(20, Math.min(scene.width - 20, player.x));
  player.y = Math.max(315, Math.min(scene.height - 19, player.y));

  if (!relic.collected && Math.hypot(player.x - relic.x, player.y - relic.y) < 27) {
    relic.collected = true;
    relicStatus.textContent = "1 / 1";
    gameMessage.textContent = "Relic recovered. The desert keeps its secrets no longer.";
  }
}

function render(time) {
  const delta = Math.min((time - previousTime) / 1000 || 0, 0.05);
  previousTime = time;

  update(delta);
  drawBackground();
  drawRuin();
  drawRelic(time);
  drawPlayer();
  window.requestAnimationFrame(render);
}

function keyDown(event) {
  const key = event.key.toLowerCase();
  if (["arrowleft", "arrowright", "arrowup", "arrowdown", "w", "a", "s", "d"].includes(key)) {
    event.preventDefault();
    keys.add(key);
  }
}

function keyUp(event) {
  keys.delete(event.key.toLowerCase());
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("keydown", keyDown);
window.addEventListener("keyup", keyUp);
window.addEventListener("blur", () => keys.clear());
resizeCanvas();
window.requestAnimationFrame(render);