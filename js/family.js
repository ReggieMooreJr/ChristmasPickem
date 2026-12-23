/* CHRISTMAS HOMEPAGE SLIDESHOW */

(() => {
  "use strict";

  const slideshow = document.getElementById("slideshow");

  if (!slideshow) return;

  const status = document.getElementById("photo-status");
  const counter = document.getElementById("counter");
  const previousButton = document.querySelector(
    "[data-slide-direction='-1']"
  );
  const nextButton = document.querySelector(
    "[data-slide-direction='1']"
  );

  const apiURL =
    "https://api.github.com/repos/" +
    "ReggieMooreJr/ChristmasPickem/" +
    "contents/Images?ref=main";

  let slides = [];
  let currentSlide = 0;
  let timer;
  let requestId = 0;

  function setControlsEnabled(enabled) {
    if (previousButton) previousButton.disabled = !enabled;
    if (nextButton) nextButton.disabled = !enabled;
  }

  function showSlide(index) {
    if (!slides.length) return;

    currentSlide =
      (index + slides.length) % slides.length;

    slides.forEach((image, indexValue) => {
      const active = indexValue === currentSlide;

      image.classList.toggle("active", active);

      if (active) {
        image.setAttribute("aria-hidden", "false");
      } else {
        image.setAttribute("aria-hidden", "true");
      }
    });

    if (counter) {
      counter.textContent =
        `${currentSlide + 1} / ${slides.length}`;
    }

    setControlsEnabled(slides.length > 1);
  }

  function stopTimer() {
    window.clearInterval(timer);
  }

  function startTimer() {
    stopTimer();

    if (
      slides.length > 1 &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      timer = window.setInterval(() => {
        showSlide(currentSlide + 1);
      }, 5000);
    }
  }

  document.querySelectorAll("[data-slide-direction]")
    .forEach(button => {
      button.addEventListener("click", () => {
        const direction = Number(
          button.dataset.slideDirection
        );

        if (!Number.isFinite(direction)) return;

        showSlide(currentSlide + direction);
        startTimer();
      });
    });

  function imagePath(file) {
    return `./Images/${encodeURIComponent(file.name)}`;
  }

  function verifyImage(file) {
    return new Promise(resolve => {
      const image = new Image();

      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = imagePath(file);
    });
  }

  function createAltText(fileName, index) {
    const name = fileName
      .replace(/\.[^.]+$/, "")
      .replace(/[_-]+/g, " ")
      .replace(/\b\d+\b/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (name) {
      return `Family Christmas memory: ${name}`;
    }

    return `Family Christmas memory ${index + 1}`;
  }

  async function loadHomepage() {
    const thisRequest = ++requestId;

    setControlsEnabled(false);

    if (status) {
      status.textContent = "Loading family photos...";
    }

    if (counter) {
      counter.textContent = "Loading photos...";
    }

    try {
      const response = await fetch(apiURL);

      if (!response.ok) {
        throw new Error(`GitHub API status: ${response.status}`);
      }

      const files = await response.json();

      if (thisRequest !== requestId) return;

      const images = files.filter(file =>
        file.type === "file" &&
        /\.(jpg|jpeg|png|webp|gif|avif)$/i.test(file.name)
      );

      const cards = [
        ["santa-image", /santa|north\.pole/i],
        ["deals-image", /deals|shopping/i],
        ["secret-image", /secret|gift\.exchange/i],
        ["nba-image", /nba|basketball|pickem/i],
        ["calendar-image", /calendar/i]
      ];

      const used = new Set();

      for (const [id, pattern] of cards) {
        const target = document.getElementById(id);

        if (!target) continue;

        const file = images.find(candidate =>
          !used.has(candidate.name) &&
          pattern.test(candidate.name)
        );

        if (!file) continue;

        const image = await verifyImage(file);

        if (image) {
          used.add(file.name);
          image.alt = "";
          target.appendChild(image);
        }
      }

      const photos = images
        .filter(file => !used.has(file.name))
        .sort((first, second) =>
          first.name.localeCompare(
            second.name,
            undefined,
            { numeric: true }
          )
        );

      slideshow.querySelectorAll(".slide")
        .forEach(image => image.remove());

      slides = [];
      currentSlide = 0;

      for (const photo of photos) {
        if (slides.length >= 12) break;

        const image = await verifyImage(photo);

        if (!image) continue;

        image.className = "slide";
        image.alt = createAltText(
          photo.name,
          slides.length
        );

        image.setAttribute("aria-hidden", "true");
        slideshow.appendChild(image);
        slides.push(image);
      }

      if (!slides.length) {
        throw new Error("No displayable photos found");
      }

      showSlide(0);
      startTimer();

      if (status) {
        status.textContent =
          `${slides.length} family photo${slides.length === 1 ? "" : "s"} loaded`;
      }

    } catch (error) {
      stopTimer();
      setControlsEnabled(false);

      if (status) {
        status.textContent =
          `Unable to load photos: ${error.message}`;
      }

      if (counter) {
        counter.textContent = "0 photos";
      }

      console.error(error);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopTimer();
    } else {
      startTimer();
    }
  });

  loadHomepage();
})();
