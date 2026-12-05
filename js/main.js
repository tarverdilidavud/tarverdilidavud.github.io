const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".nav-menu");

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    navMenu.classList.toggle("is-open", !isExpanded);
  });
}

const startButton = document.querySelector("#game-start");
const targetButton = document.querySelector("#game-target");

if (startButton && targetButton) {
  const timeDisplay = document.querySelector("#game-time");
  const scoreDisplay = document.querySelector("#game-score");
  const message = document.querySelector("#game-message");
  let timeLeft = 10;
  let score = 0;
  let timerId;

  const finishGame = () => {
    window.clearInterval(timerId);
    targetButton.disabled = true;
    targetButton.textContent = "Time's up!";
    startButton.disabled = false;
    startButton.textContent = "Play again";
    message.textContent = `Final score: ${score}.`;
  };

  startButton.addEventListener("click", () => {
    window.clearInterval(timerId);
    timeLeft = 10;
    score = 0;
    timeDisplay.textContent = String(timeLeft);
    scoreDisplay.textContent = String(score);
    message.textContent = "Go!";
    targetButton.disabled = false;
    targetButton.textContent = "Click me!";
    startButton.disabled = true;
    timerId = window.setInterval(() => {
      timeLeft -= 1;
      timeDisplay.textContent = String(timeLeft);
      if (timeLeft <= 0) finishGame();
    }, 1000);
  });

  targetButton.addEventListener("click", () => {
    if (targetButton.disabled) return;
    score += 1;
    scoreDisplay.textContent = String(score);
  });
}
