
// =====================================
// ELEMENTS
// =====================================

const entrance = document.getElementById("entrance");
const envelope = document.getElementById("envelope");
const envelopeOpener = document.getElementById("envelopeOpener");
const envelopeHint = document.getElementById("envelopeHint");
const tapInstruction = document.getElementById("tapInstruction");

const nameForm = document.getElementById("nameForm");
const nameInput = document.getElementById("nameInput");
const errorMessage = document.getElementById("errorMessage");

const carousel = document.querySelector(".carousel");
const pages = document.querySelectorAll(".page");
const nextButton = document.querySelector(".nav.next");
const prevButton = document.querySelector(".nav.prev");
const pageCounter = document.querySelector(".page-counter");

const snowman = document.getElementById("snowman");
const snowmanSpeech = document.getElementById("snowmanSpeech");
const snowmanMessage = document.getElementById("snowmanMessage");

const reindeer = document.getElementById("reindeer");
const envelopeScene = document.querySelector(".envelope-scene");


// =====================================
// CAROUSEL NAVIGATION
// =====================================

let currentPage = 0;

function showPage(index) {
  if (index < 0) {
    index = pages.length - 1;
  }

  if (index >= pages.length) {
    index = 0;
  }

  pages.forEach((page, i) => {
    page.classList.toggle("active", i === index);
  });

  currentPage = index;

  pageCounter.textContent =
    `${currentPage + 1} / ${pages.length}`;
}


// =====================================
// VIDEO INTERACTION PROTECTION
// =====================================

// These elements should never trigger carousel navigation.

function isVideoInteraction(target) {
  if (!(target instanceof Element)) {
    return false;
  }

  return Boolean(
    target.closest(`
      video,
      iframe,
      audio,
      .video,
      .video-container,
      .video-wrapper,
      .video-player,
      .video-frame,
      .video-box,
      [data-carousel-ignore]
    `)
  );
}


// =====================================
// NEXT AND PREVIOUS BUTTONS
// =====================================

nextButton.addEventListener("click", (event) => {
  event.stopPropagation();
  showPage(currentPage + 1);
});

prevButton.addEventListener("click", (event) => {
  event.stopPropagation();
  showPage(currentPage - 1);
});


// =====================================
// DESKTOP / GENERAL CLICK NAVIGATION
// =====================================

carousel.addEventListener("click", (event) => {

  // Do not navigate when clicking a video or its wrapper.
  if (isVideoInteraction(event.target)) {
    return;
  }

  if (
    event.target.closest(".nav") ||
    event.target.closest(".snowman") ||
    event.target.closest(".reindeer")
  ) {
    return;
  }

  const midpoint = window.innerWidth / 2;

  if (event.clientX > midpoint) {
    showPage(currentPage + 1);
  } else {
    showPage(currentPage - 1);
  }
});


// =====================================
// KEYBOARD NAVIGATION
// =====================================

document.addEventListener("keydown", (event) => {
  if (!carousel.classList.contains("visible")) {
    return;
  }

  // Do not change pages while typing in an input.
  const activeElement = document.activeElement;

  if (
    activeElement &&
    (
      activeElement.tagName === "INPUT" ||
      activeElement.tagName === "TEXTAREA" ||
      activeElement.isContentEditable
    )
  ) {
    return;
  }

  if (event.key === "ArrowRight") {
    showPage(currentPage + 1);
  }

  if (event.key === "ArrowLeft") {
    showPage(currentPage - 1);
  }
});


// =====================================
// MOBILE SWIPE NAVIGATION
// =====================================

let touchStartX = 0;
let touchStartY = 0;
let touchStartedOnVideo = false;

carousel.addEventListener("touchstart", (event) => {

  const touchTarget = event.target;

  // Remember if the gesture began on a video.
  // This prevents a swipe from the video from changing pages.
  touchStartedOnVideo = isVideoInteraction(touchTarget);

  if (touchStartedOnVideo) {
    touchStartX = 0;
    touchStartY = 0;
    return;
  }

  touchStartX = event.changedTouches[0].screenX;
  touchStartY = event.changedTouches[0].screenY;

}, { passive: true });


carousel.addEventListener("touchend", (event) => {

  // Ignore gestures that started on a video.
  if (touchStartedOnVideo) {
    touchStartedOnVideo = false;
    return;
  }

  const touchEndX = event.changedTouches[0].screenX;
  const touchEndY = event.changedTouches[0].screenY;

  const differenceX = touchStartX - touchEndX;
  const differenceY = touchStartY - touchEndY;

  // Ignore small movements.
  if (Math.abs(differenceX) < 50) return;

  // Ignore vertical scrolling gestures.
  if (Math.abs(differenceX) < Math.abs(differenceY)) return;

  if (differenceX > 0) {
    showPage(currentPage + 1);
  } else {
    showPage(currentPage - 1);
  }

}, { passive: true });


carousel.addEventListener("touchcancel", () => {
  touchStartedOnVideo = false;
  touchStartX = 0;
  touchStartY = 0;
}, { passive: true });


// =====================================
// FALLING SNOW
// =====================================

const snowContainer = document.querySelector(".snow-container");

function createSnowflakes() {
  const totalSnowflakes = 50;

  for (let i = 0; i < totalSnowflakes; i++) {
    const snowflake = document.createElement("span");

    snowflake.className = "snowflake";
    snowflake.textContent = Math.random() > 0.5 ? "❄" : "•";

    snowflake.style.left = Math.random() * 100 + "%";
    snowflake.style.fontSize =
      (Math.random() * 12 + 7) + "px";

    snowflake.style.animationDuration =
      (Math.random() * 8 + 7) + "s";

    snowflake.style.animationDelay =
      (Math.random() * 10) + "s";

    snowflake.style.opacity =
      Math.random() * 0.6 + 0.3;

    snowContainer.appendChild(snowflake);
  }
}

createSnowflakes();


// =====================================
// SNOWMAN AUTOMATIC MESSAGES
// =====================================

const snowmanMessages = [
  "Debi loves you ha! remember that ❤️",
  "dont worry about anything oki? lablab taka 💗",
  "read them carefully ha, i love you ❤️"
];

let messageIndex = 0;
let messageTimer = null;
let hideSpeechTimer = null;
let snowmanStarted = false;

function showSnowmanMessage(message, duration = 5000) {
  snowmanMessage.textContent = message;

  snowmanSpeech.classList.add("show");

  clearTimeout(hideSpeechTimer);

  hideSpeechTimer = setTimeout(() => {
    snowmanSpeech.classList.remove("show");
  }, duration);
}

function scheduleNextSnowmanMessage(delay = 10000) {
  clearTimeout(messageTimer);

  if (!snowmanStarted) return;

  messageTimer = setTimeout(() => {
    showSnowmanMessage(
      snowmanMessages[messageIndex],
      5000
    );

    messageIndex =
      (messageIndex + 1) % snowmanMessages.length;

    scheduleNextSnowmanMessage(10000);

  }, delay);
}

function startSnowmanMessages() {
  if (snowmanStarted) return;

  snowmanStarted = true;

  messageTimer = setTimeout(() => {
    showSnowmanMessage(
      snowmanMessages[messageIndex],
      5000
    );

    messageIndex =
      (messageIndex + 1) % snowmanMessages.length;

    scheduleNextSnowmanMessage(10000);

  }, 2500);
}


// =====================================
// SNOWMAN INTERACTION
// =====================================

snowman.addEventListener("click", (event) => {
  event.stopPropagation();

  clearTimeout(messageTimer);
  clearTimeout(hideSpeechTimer);

  snowman.classList.remove("waving");

  void snowman.offsetWidth;

  snowman.classList.add("waving");

  showSnowmanMessage(
    "Hey, that hurts! 😭",
    3000
  );

  setTimeout(() => {
    snowman.classList.remove("waving");
  }, 1200);

  if (snowmanStarted) {
    scheduleNextSnowmanMessage(4500);
  }
});


// =====================================
// REINDEER INTERACTION
// =====================================

reindeer.addEventListener("click", (event) => {
  event.stopPropagation();

  reindeer.classList.remove("reacting");

  void reindeer.offsetWidth;

  reindeer.classList.add("reacting");

  setTimeout(() => {
    reindeer.classList.remove("reacting");
  }, 1100);
});


// =====================================
// ENVELOPE POINTER INTERACTION
// =====================================

if (envelopeScene) {
  envelopeScene.addEventListener("pointermove", (event) => {
    if (envelope.classList.contains("opened")) return;

    if (event.pointerType === "touch") return;

    const bounds = envelopeScene.getBoundingClientRect();

    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    envelopeScene.style.setProperty(
      "--scene-rotate-y",
      `${x * 5}deg`
    );

    envelopeScene.style.setProperty(
      "--scene-rotate-x",
      `${-y * 4}deg`
    );
  });

  envelopeScene.addEventListener("pointerleave", () => {
    envelopeScene.style.setProperty("--scene-rotate-x", "0deg");
    envelopeScene.style.setProperty("--scene-rotate-y", "0deg");
  });
}


// =====================================
// FLOATING HEART ANIMATION
// =====================================

function createEntranceHearts() {
  const symbols = ["♡", "♥", "✦", "♡"];

  for (let i = 0; i < 9; i++) {
    const heart = document.createElement("span");

    heart.className = "entrance-heart";
    heart.textContent = symbols[i % symbols.length];

    heart.style.setProperty(
      "--heart-x",
      `${35 + Math.random() * 30}%`
    );

    heart.style.setProperty(
      "--heart-y",
      `${43 + Math.random() * 16}%`
    );

    heart.style.setProperty(
      "--heart-size",
      `${14 + Math.random() * 13}px`
    );

    heart.style.animationDelay =
      `${Math.random() * 0.25}s`;

    entrance.appendChild(heart);

    heart.addEventListener(
      "animationend",
      () => heart.remove(),
      { once: true }
    );
  }
}


// =====================================
// ENVELOPE OPENING
// =====================================

let envelopeOpened = false;

function openEnvelope() {
  if (envelopeOpened) return;

  envelopeOpened = true;

  envelope.classList.add("opened");

  createEntranceHearts();

  envelopeHint.textContent = "A letter just for you ♡";
  tapInstruction.textContent = "Enter your name above";

  envelopeOpener.disabled = true;
  envelopeOpener.setAttribute("aria-hidden", "true");

  envelopeScene.style.setProperty("--scene-rotate-x", "0deg");
  envelopeScene.style.setProperty("--scene-rotate-y", "0deg");

  setTimeout(() => {
    nameInput.focus({ preventScroll: true });
  }, 1050);
}


// The whole envelope is clickable, not just the seal.

envelope.addEventListener("click", (event) => {
  if (envelopeOpened) return;

  if (event.target.closest("#nameForm")) return;

  openEnvelope();
});


// Keep keyboard accessibility for the opener.

envelopeOpener.addEventListener("click", (event) => {
  event.stopPropagation();
  openEnvelope();
});


// =====================================
// NAME VERIFICATION
// =====================================

let nameAccepted = false;

nameForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!envelopeOpened || nameAccepted) return;

  const enteredName =
    nameInput.value.trim().toLowerCase();

  if (enteredName === "zildjian") {
    nameAccepted = true;

    errorMessage.classList.remove("show");

    envelope.classList.add("success");

    envelopeHint.textContent = "Surprise! ❤️";
    tapInstruction.textContent = "";

    setTimeout(() => {
      entrance.classList.add("hidden");
      carousel.classList.add("visible");

      showPage(0);

      startSnowmanMessages();

    }, 1100);

  } else {
    errorMessage.classList.remove("show");

    void errorMessage.offsetWidth;

    errorMessage.classList.add("show");

    nameInput.value = "";
    nameInput.focus();

    envelope.classList.remove("shake");

    void envelope.offsetWidth;

    envelope.classList.add("shake");

    setTimeout(() => {
      envelope.classList.remove("shake");
    }, 500);
  }
});


// =====================================
// INITIALIZE
// =====================================

showPage(0);
