const FOCUS_SEC = 25 * 60;
const BREAK_SEC = 5 * 60;

let mode = "focus";
let remaining = FOCUS_SEC;
let intervalId = null;

const timerEl = document.getElementById("timer");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const focusBtn = document.getElementById("focus-btn");
const breakBtn = document.getElementById("break-btn");
const countEl = document.getElementById("count");

let completed = Number(localStorage.getItem("pomo_count") || 0);
countEl.textContent = completed;

function render() {
  const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
  const secs = String(remaining % 60).padStart(2, "0");
  const formatted = `${mins}:${secs}`;
  timerEl.textContent = formatted;
  document.title = `${formatted} — PomoEngine`;
}

function playChime() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  osc.frequency.value = 880;
  osc.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.35);
}

function switchMode(nextMode) {
  clearInterval(intervalId);
  intervalId = null;
  mode = nextMode;
  remaining = mode === "focus" ? FOCUS_SEC : BREAK_SEC;
  startBtn.textContent = "Start";
  focusBtn.classList.toggle("active", mode === "focus");
  breakBtn.classList.toggle("active", mode === "break");
  render();
}

startBtn.addEventListener("click", () => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    startBtn.textContent = "Start";
    return;
  }

  startBtn.textContent = "Pause";
  intervalId = setInterval(() => {
    remaining -= 1;
    render();

    if (remaining <= 0) {
      clearInterval(intervalId);
      intervalId = null;
      playChime();
      if (mode === "focus") {
        completed += 1;
        localStorage.setItem("pomo_count", completed);
        countEl.textContent = completed;
      }
      switchMode(mode === "focus" ? "break" : "focus");
    }
  }, 1000);
});

resetBtn.addEventListener("click", () => switchMode(mode));
focusBtn.addEventListener("click", () => switchMode("focus"));
breakBtn.addEventListener("click", () => switchMode("break"));

render();
