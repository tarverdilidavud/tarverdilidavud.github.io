const canvas = document.querySelector("#resume-canvas");
const context = canvas.getContext("2d");
const startButton = document.querySelector("#game-start");
const checkpointOverlay = document.querySelector("#checkpoint-overlay");
const checkpointCount = document.querySelector("#checkpoint-count");
const checkpointTitle = document.querySelector("#checkpoint-title");
const checkpointDetails = document.querySelector("#checkpoint-details");
const continueButton = document.querySelector("#checkpoint-continue");
const gameOverlay = document.querySelector("#game-overlay");
const startPanel = document.querySelector("#start-panel");
const completePanel = document.querySelector("#complete-panel");
const progressFill = document.querySelector("#progress-fill");
const progressLabel = document.querySelector("#progress-label");
const progressPercent = document.querySelector("#progress-percent");
const progressBar = document.querySelector(".journey-progress-track");

const worldWidth = 960;
const worldHeight = 560;
const checkpoints = [
  {
    title: "Sumgayit Gymnasium",
    details: "Gymnasium with natural science bias, Sumgayit (2019 – 2026)",
    x: 160,
    y: 425,
    labelX: 160,
    labelY: 480
  },
  {
    title: "First Olympiads",
    details: "Gold Medal, Republic Subject Competition (Mathematics) (2021)\nBronze Medal, Republic Subject Competition (Physics) (2022)",
    x: 350,
    y: 360,
    labelX: 350,
    labelY: 310
  },
  {
    title: "JBMO Silver",
    details: "Silver Medal, Junior Balkan Mathematical Olympiad, Tirana (2023)\nSilver Medal, Junior Balkan Mathematical Olympiad, Antalya (2024)",
    x: 540,
    y: 435,
    labelX: 540,
    labelY: 495
  },
  {
    title: "IMO 2025",
    details: "Honourable Mention, International Mathematical Olympiad (IMO), Australia (2025)",
    x: 765,
    y: 355,
    labelX: 770,
    labelY: 300
  },
  {
    title: "Research Paper",
    details: 'Co-author, "Adaptive Boundary Penalization and Error Analysis in Physics-Informed Neural Networks"\nIBSCongress, Munich, Germany (2025)',
    x: 710,
    y: 215,
    labelX: 710,
    labelY: 265
  },
  {
    title: "ADA University",
    details: "BSc in Computer Science, ADA University, Baku (2026 – present)",
    x: 500,
    y: 145,
    labelX: 500,
    labelY: 95
  },
  {
    title: "Roof Academy",
    details: "Math Olympiad Instructor, Roof Academic Training, Baku (June 2025 – present)",
    x: 280,
    y: 230,
    labelX: 280,
    labelY: 180
  }
];

const player = { x: 74, y: 500, angle: 0 };
const pressedDirections = new Set();
const driveButtons = document.querySelectorAll("[data-drive]");
const directionByKey = new Map([
  ["arrowup", "up"], ["w", "up"],
  ["arrowdown", "down"], ["s", "down"],
  ["arrowleft", "left"], ["a", "left"],
  ["arrowright", "right"], ["d", "right"]
]);

let scaleX = 1;
let scaleY = 1;
let completedCheckpoints = 0;
let journeyStarted = false;
let checkpointOpen = false;
let journeyComplete = false;
let previousFrame = 0;

function traceRoad() {
  context.beginPath();
  context.moveTo(72, 500);
  context.bezierCurveTo(95, 440, 120, 425, 160, 425);
  context.bezierCurveTo(240, 425, 255, 360, 350, 360);
  context.bezierCurveTo(430, 360, 440, 440, 540, 435);
  context.bezierCurveTo(640, 430, 680, 360, 765, 355);
  context.bezierCurveTo(820, 350, 790, 220, 710, 215);
  context.bezierCurveTo(630, 205, 600, 145, 500, 145);
  context.bezierCurveTo(400, 145, 360, 225, 280, 230);
  context.bezierCurveTo(210, 235, 175, 180, 120, 70);
}

function drawBackground() {
  context.fillStyle = "#102a32";
  context.fillRect(0, 0, worldWidth, worldHeight);
  context.strokeStyle = "rgba(151, 196, 163, .075)";
  context.lineWidth = 1;
  for (let x = 20; x < worldWidth; x += 42) {
    for (let y = 18; y < worldHeight; y += 42) {
      context.beginPath();
      context.arc(x, y, 1.4, 0, Math.PI * 2);
      context.stroke();
    }
  }
}

function drawRoad() {
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";

  traceRoad();
  context.strokeStyle = "#537565";
  context.lineWidth = 150;
  context.stroke();

  traceRoad();
  context.strokeStyle = "#283747";
  context.lineWidth = 132;
  context.stroke();

  traceRoad();
  context.setLineDash([17, 22]);
  context.strokeStyle = "rgba(218, 210, 154, .7)";
  context.lineWidth = 3;
  context.stroke();
  context.setLineDash([]);
  context.restore();
}

function drawLabel(label, x, y) {
  const inverseScale = 1 / Math.max(.25, Math.min(scaleX, scaleY));
  const fontSize = 12 * inverseScale;
  context.save();
  context.font = `600 ${fontSize}px "Segoe UI", Arial, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  const paddingX = 9 * inverseScale;
  const boxHeight = 23 * inverseScale;
  const boxWidth = context.measureText(label).width + paddingX * 2;
  context.fillStyle = "rgba(8, 20, 32, .94)";
  context.fillRect(x - boxWidth / 2, y - boxHeight / 2, boxWidth, boxHeight);
  context.strokeStyle = "rgba(134, 177, 174, .38)";
  context.lineWidth = inverseScale;
  context.strokeRect(x - boxWidth / 2, y - boxHeight / 2, boxWidth, boxHeight);
  context.fillStyle = "#edf4ed";
  context.fillText(label, x, y);
  context.restore();
}

function drawCheckpoints(timestamp) {
  checkpoints.forEach((checkpoint, index) => {
    const isComplete = index < completedCheckpoints;
    const isNext = index === completedCheckpoints && journeyStarted && !journeyComplete;
    const pulse = isNext ? 1 + Math.sin(timestamp / 180) * .12 : 1;
    const color = isComplete ? "#65d8c0" : isNext ? "#f0d98a" : "#b2c0c5";

    context.save();
    context.globalAlpha = isNext ? .34 : .18;
    context.fillStyle = color;
    context.beginPath();
    context.arc(checkpoint.x, checkpoint.y, 27 * pulse, 0, Math.PI * 2);
    context.fill();
    context.restore();

    context.beginPath();
    context.arc(checkpoint.x, checkpoint.y, 17 * pulse, 0, Math.PI * 2);
    context.fillStyle = "#132b38";
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = color;
    context.stroke();

    const inverseScale = 1 / Math.max(.25, Math.min(scaleX, scaleY));
    context.fillStyle = color;
    context.font = `700 ${10 * inverseScale}px "Segoe UI", Arial, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(isComplete ? "✓" : String(index + 1), checkpoint.x, checkpoint.y + .5);

    drawLabel(checkpoint.title, checkpoint.labelX, checkpoint.labelY);
  });
}

function drawCar() {
  context.save();
  context.translate(player.x, player.y);
  context.rotate(player.angle);

  context.fillStyle = "#07131c";
  context.fillRect(-15, -15, 5, 12);
  context.fillRect(10, -15, 5, 12);
  context.fillRect(-15, 8, 5, 12);
  context.fillRect(10, 8, 5, 12);

  context.beginPath();
  context.moveTo(0, -23);
  context.lineTo(11, -14);
  context.lineTo(12, 12);
  context.lineTo(7, 21);
  context.lineTo(-7, 21);
  context.lineTo(-12, 12);
  context.lineTo(-11, -14);
  context.closePath();
  context.fillStyle = "#66ddc2";
  context.fill();
  context.lineWidth = 2;
  context.strokeStyle = "#d9fff3";
  context.stroke();

  context.beginPath();
  context.moveTo(-7, -9);
  context.lineTo(7, -9);
  context.lineTo(8, 1);
  context.lineTo(-8, 1);
  context.closePath();
  context.fillStyle = "#17394a";
  context.fill();

  context.fillStyle = "#fff1bd";
  context.fillRect(-8, -20, 4, 3);
  context.fillRect(4, -20, 4, 3);
  context.restore();
}

function draw(timestamp = 0) {
  context.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  drawBackground();
  drawRoad();
  drawCheckpoints(timestamp);
  drawCar();
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio));
  canvas.height = Math.max(1, Math.round(bounds.height * pixelRatio));
  // Keep the game world fixed while scaling its drawing to the canvas size.
  scaleX = canvas.width / worldWidth;
  scaleY = canvas.height / worldHeight;
  draw(performance.now());
}

function updateProgress() {
  const percent = Math.round((completedCheckpoints / checkpoints.length) * 100);
  progressFill.style.width = `${percent}%`;
  progressLabel.textContent = `${completedCheckpoints} / ${checkpoints.length} checkpoints`;
  progressPercent.textContent = `${percent}%`;
  progressBar.setAttribute("aria-valuenow", String(completedCheckpoints));
}

function showCheckpoint(checkpoint) {
  checkpointOpen = true;
  pressedDirections.clear();
  checkpointCount.textContent = `CHECKPOINT ${completedCheckpoints} OF ${checkpoints.length}`;
  checkpointTitle.textContent = checkpoint.title;
  checkpointDetails.textContent = checkpoint.details;
  checkpointOverlay.hidden = false;
  continueButton.focus();
}

function finishJourney() {
  journeyComplete = true;
  journeyStarted = false;
  checkpointOpen = false;
  pressedDirections.clear();
  startPanel.hidden = true;
  completePanel.hidden = false;
  gameOverlay.hidden = false;
  completePanel.querySelector("h2").focus();
}

function continueJourney() {
  checkpointOverlay.hidden = true;
  checkpointOpen = false;
  if (completedCheckpoints === checkpoints.length) {
    finishJourney();
    return;
  }
  canvas.focus({ preventScroll: true });
}

function beginJourney() {
  completedCheckpoints = 0;
  player.x = 74;
  player.y = 500;
  player.angle = 0;
  journeyStarted = true;
  checkpointOpen = false;
  journeyComplete = false;
  pressedDirections.clear();
  startPanel.hidden = false;
  completePanel.hidden = true;
  checkpointOverlay.hidden = true;
  gameOverlay.hidden = true;
  updateProgress();
  canvas.focus({ preventScroll: true });
}

function reachNextCheckpoint() {
  const checkpoint = checkpoints[completedCheckpoints];
  if (!checkpoint) return;
  if (Math.hypot(player.x - checkpoint.x, player.y - checkpoint.y) > 36) return;
  completedCheckpoints += 1;
  updateProgress();
  showCheckpoint(checkpoint);
}

function updatePlayer(deltaSeconds) {
  const horizontal = Number(pressedDirections.has("right")) - Number(pressedDirections.has("left"));
  const vertical = Number(pressedDirections.has("down")) - Number(pressedDirections.has("up"));
  if (horizontal === 0 && vertical === 0) return;

  // Normalize input so diagonal movement is not faster.
  const magnitude = Math.hypot(horizontal, vertical);
  const directionX = horizontal / magnitude;
  const directionY = vertical / magnitude;
  const speed = 220;
  player.x = Math.max(22, Math.min(worldWidth - 22, player.x + directionX * speed * deltaSeconds));
  player.y = Math.max(22, Math.min(worldHeight - 22, player.y + directionY * speed * deltaSeconds));

  const targetAngle = Math.atan2(directionY, directionX) + Math.PI / 2;
  const angleDifference = Math.atan2(
    Math.sin(targetAngle - player.angle),
    Math.cos(targetAngle - player.angle)
  );
  player.angle += angleDifference * Math.min(1, deltaSeconds * 10);
  reachNextCheckpoint();
}

function animationFrame(timestamp) {
  const deltaSeconds = previousFrame === 0 ? 0 : Math.min((timestamp - previousFrame) / 1000, .05);
  previousFrame = timestamp;
  if (journeyStarted && !checkpointOpen && !journeyComplete) updatePlayer(deltaSeconds);
  draw(timestamp);
  window.requestAnimationFrame(animationFrame);
}

startButton.addEventListener("click", beginJourney);
continueButton.addEventListener("click", continueJourney);

document.addEventListener("keydown", event => {
  const direction = directionByKey.get(event.key.toLowerCase());
  if (!direction || !journeyStarted || checkpointOpen || journeyComplete) return;
  event.preventDefault();
  pressedDirections.add(direction);
});

document.addEventListener("keyup", event => {
  const direction = directionByKey.get(event.key.toLowerCase());
  if (direction) pressedDirections.delete(direction);
});

window.addEventListener("blur", () => pressedDirections.clear());
window.addEventListener("resize", resizeCanvas);

driveButtons.forEach(button => {
  const direction = button.dataset.drive;
  button.addEventListener("pointerdown", event => {
    if (!journeyStarted || checkpointOpen || journeyComplete) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    pressedDirections.add(direction);
  });
  const release = () => pressedDirections.delete(direction);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

resizeCanvas();
window.requestAnimationFrame(animationFrame);
