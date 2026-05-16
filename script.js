const slides = Array.from(document.querySelectorAll(".slide"));
const prevButton = document.querySelector("#prevSlide");
const nextButton = document.querySelector("#nextSlide");
const counter = document.querySelector("#counter");
const progressBar = document.querySelector("#progressBar");
const noteDrawer = document.querySelector("#noteDrawer");
const notesToggle = document.querySelector("#notesToggle");
const fullscreenToggle = document.querySelector("#fullscreenToggle");
const printDeck = document.querySelector("#printDeck");
const confettiLayer = document.querySelector("#confettiLayer");

let current = 0;
let notesOpen = false;
const timers = new Map();

function pad(number) {
  return String(number).padStart(2, "0");
}

function updateNotes() {
  const note = slides[current].querySelector(".speaker-note");
  noteDrawer.innerHTML = note ? `<p>${note.textContent.trim()}</p>` : "";
  noteDrawer.classList.toggle("open", notesOpen && Boolean(note));
}

function showSlide(index) {
  current = (index + slides.length) % slides.length;

  slides.forEach((slide, slideIndex) => {
    const active = slideIndex === current;
    slide.classList.toggle("active", active);
    slide.setAttribute("aria-hidden", String(!active));
  });

  counter.textContent = `${pad(current + 1)} / ${pad(slides.length)}`;
  progressBar.style.width = `${((current + 1) / slides.length) * 100}%`;
  updateNotes();
  history.replaceState(null, "", `#slide-${pad(current + 1)}`);
}

function nextSlide() {
  showSlide(current + 1);
}

function previousSlide() {
  showSlide(current - 1);
}

function launchConfetti(amount = 64) {
  const colors = ["#d8ff61", "#35d7ff", "#ff5c35", "#ffb28f", "#9c5cff", "#ffffff"];
  for (let i = 0; i < amount; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = `${Math.random() * 220}ms`;
    piece.style.transform = `rotate(${Math.random() * 180}deg)`;
    confettiLayer.appendChild(piece);
    window.setTimeout(() => piece.remove(), 1300);
  }
}

prevButton.addEventListener("click", previousSlide);
nextButton.addEventListener("click", nextSlide);

notesToggle.addEventListener("click", () => {
  notesOpen = !notesOpen;
  updateNotes();
});

fullscreenToggle.addEventListener("click", async () => {
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen();
  } else {
    await document.exitFullscreen();
  }
});

document.addEventListener("mousemove", (e) => {
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    if (e.clientY > window.innerHeight - 150) {
      document.body.classList.add("show-controls");
    } else {
      document.body.classList.remove("show-controls");
    }
  }
});

printDeck.addEventListener("click", () => window.print());

document.addEventListener("keydown", (event) => {
  const target = event.target;
  const typing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
  if (typing) return;

  if (["ArrowRight", "PageDown", " "].includes(event.key)) {
    event.preventDefault();
    nextSlide();
  }

  if (["ArrowLeft", "PageUp"].includes(event.key)) {
    event.preventDefault();
    previousSlide();
  }

  if (event.key === "Home") {
    event.preventDefault();
    showSlide(0);
  }

  if (event.key === "End") {
    event.preventDefault();
    showSlide(slides.length - 1);
  }

  if (event.key.toLowerCase() === "n") {
    notesOpen = !notesOpen;
    updateNotes();
  }

  if (event.key.toLowerCase() === "f") {
    fullscreenToggle.click();
  }
});

document.querySelectorAll(".reveal-card").forEach((button) => {
  button.addEventListener("click", () => {
    const output = document.querySelector("#trauma-output");
    output.textContent = button.dataset.reveal;
  });
});

const confidenceRange = document.querySelector("#confidenceRange");
const confidenceBar = document.querySelector("#confidenceBar");
const confidenceText = document.querySelector("#confidenceText");

function updateConfidence() {
  const value = Number(confidenceRange.value);
  confidenceBar.style.width = `${value}%`;
  if (value < 35) {
    confidenceText.textContent = "Trava baixa. Você já consegue entrar no jogo.";
  } else if (value < 70) {
    confidenceText.textContent = "Trava normal. Ainda dá para falar com frases pequenas.";
  } else {
    confidenceText.textContent = "Trava alta. Hoje vale apontar, rir e tentar uma palavra.";
  }
}

confidenceRange.addEventListener("input", updateConfidence);
updateConfidence();

document.querySelectorAll(".agree, .rule-card").forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.toggle("checked");
    const group = button.closest(".contract-table, .rules-stack");
    if (!group) return;
    const buttons = Array.from(group.querySelectorAll("button"));
    if (buttons.every((item) => item.classList.contains("checked"))) {
      launchConfetti(34);
    }
  });
});

document.querySelectorAll(".word-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    chip.classList.toggle("revealed");
  });
});

const wordBank = [
  "Wi-Fi",
  "Download",
  "Spoiler",
  "Crush",
  "Fake",
  "Play",
  "Game",
  "Like",
  "Feedback",
  "Phone",
  "Water",
  "Music",
  "Pizza",
  "Instagram",
  "Google"
];

document.querySelector("#randomWord").addEventListener("click", () => {
  const result = document.querySelector("#wordResult");
  let word = wordBank[Math.floor(Math.random() * wordBank.length)];
  if (wordBank.length > 1) {
    while (word === result.textContent) {
      word = wordBank[Math.floor(Math.random() * wordBank.length)];
    }
  }
  result.textContent = word;
});

function formatTime(seconds) {
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

document.querySelectorAll(".timer").forEach((timer) => {
  const total = Number(timer.dataset.seconds || 60);
  const timeLabel = timer.querySelector(".time");
  const startButton = timer.querySelector(".timer-start");
  const resetButton = timer.querySelector(".timer-reset");
  let remaining = total;

  function render() {
    timeLabel.textContent = formatTime(remaining);
  }

  function stop() {
    const interval = timers.get(timer);
    if (interval) {
      window.clearInterval(interval);
      timers.delete(timer);
    }
    startButton.textContent = "▶";
  }

  startButton.addEventListener("click", () => {
    if (timers.has(timer)) {
      stop();
      return;
    }

    startButton.textContent = "Ⅱ";
    const interval = window.setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      render();
      if (remaining === 0) {
        stop();
        launchConfetti(46);
      }
    }, 1000);
    timers.set(timer, interval);
  });

  resetButton.addEventListener("click", () => {
    stop();
    remaining = total;
    render();
  });

  render();
});

const names = ["Ana", "Davi", "Lari", "Gui", "Bia", "João", "Luca", "Nina"];
const likes = ["music", "pizza", "games", "coffee", "football", "Jesus", "movies", "chocolate"];
const phraseScreen = document.querySelector("#phraseScreen");

document.querySelector("#newPhrase").addEventListener("click", () => {
  const name = names[Math.floor(Math.random() * names.length)];
  const like = likes[Math.floor(Math.random() * likes.length)];
  const templates = [
    `Hi, I’m ${name}. I like ${like}.`,
    `My name is ${name}. I don’t like stress.`,
    `Hello, ${name} here. My favorite is ${like}.`,
    `I’m ${name}. I can say one sentence.`
  ];
  phraseScreen.textContent = templates[Math.floor(Math.random() * templates.length)];
});

const challengeCards = Array.from(document.querySelectorAll(".challenge-card"));
document.querySelector("#spinChallenge").addEventListener("click", () => {
  const active = Math.floor(Math.random() * challengeCards.length);
  challengeCards.forEach((card, index) => card.classList.toggle("active", index === active));
});

document.querySelector("#launchConfetti").addEventListener("click", () => {
  launchConfetti(90);
});

const hashMatch = location.hash.match(/slide-(\d+)/);
if (hashMatch) {
  const requested = Number(hashMatch[1]) - 1;
  if (requested >= 0 && requested < slides.length) {
    current = requested;
  }
}

window.addEventListener("hashchange", () => {
  const match = location.hash.match(/slide-(\d+)/);
  if (!match) return;
  const requested = Number(match[1]) - 1;
  if (requested >= 0 && requested < slides.length && requested !== current) {
    showSlide(requested);
  }
});

showSlide(current);
