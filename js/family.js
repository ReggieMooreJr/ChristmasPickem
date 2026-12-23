
/* CHRISTMAS HOMEPAGE SLIDESHOW */

(() => {
  const slideshow = document.getElementById("slideshow");

  if (!slideshow) return;

  const status = document.getElementById("photo-status");
  const counter = document.getElementById("counter");

  const apiURL =
    "https://api.github.com/repos/" +
    "ReggieMooreJr/ChristmasPickem/" +
    "contents/Images?ref=main";

  let slides = [];
  let current = 0;
  let timer;

  function showSlide(index) {
    if (!slides.length) return;

    current =
      (index + slides.length) % slides.length;

    slides.forEach((img, i) => {
      img.classList.toggle("active", i === current);
    });

    counter.textContent =
      `${current + 1} / ${slides.length}`;
  }

  function startTimer() {
    clearInterval(timer);

    if (
      slides.length > 1 &&
      !window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      timer = setInterval(() => {
        showSlide(current + 1);
      }, 5000);
    }
  }

  window.changeSlide = direction => {
    showSlide(current + direction);
    startTimer();
  };

  function imagePath(file) {
    return "./Images/" +
      encodeURIComponent(file.name);
  }

  function verifyImage(file) {
    return new Promise(resolve => {
      const img = new Image();

      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);

      img.src = imagePath(file);
    });
  }

  async function loadHomepage() {
    try {
      status.textContent = "Loading family photos...";

      const response = await fetch(apiURL);

      if (!response.ok) {
        throw new Error(
          "GitHub API status: " + response.status
        );
      }

      const files = await response.json();

      const images = files.filter(file =>
        file.type === "file" &&
        /\.(jpg|jpeg|png|webp|gif|avif)$/i
          .test(file.name)
      );

      const cards = [
        ["santa-image", /santa|north.pole/i],
        ["deals-image", /deals|shopping/i],
        ["secret-image", /secret|gift.exchange/i],
        ["nba-image", /nba|basketball|pickem/i],
        ["calendar-image", /calendar/i]
      ];

      const used = new Set();

      for (const [id, pattern] of cards) {
        const target = document.getElementById(id);

        if (!target) continue;

        const file = images.find(f =>
          !used.has(f.name) &&
          pattern.test(f.name)
        );

        if (!file) continue;

        const img = await verifyImage(file);

        if (img) {
          used.add(file.name);
          img.alt = "";
          target.appendChild(img);
        }
      }

      const photos = images
        .filter(file => !used.has(file.name))
        .sort((a, b) =>
          a.name.localeCompare(b.name, undefined, {
            numeric: true
          })
        );

      slideshow.querySelectorAll(".slide")
        .forEach(img => img.remove());

      for (const photo of photos) {
        if (slides.length >= 12) break;

        const img = await verifyImage(photo);

        if (!img) continue;

        img.className = "slide";
        img.alt =
          `Family Christmas memory ${slides.length + 1}`;

        slideshow.appendChild(img);
        slides.push(img);

        if (slides.length === 1) {
          showSlide(0);
        }
      }

      if (!slides.length) {
        throw new Error("No displayable photos found");
      }

      showSlide(0);
      startTimer();

      status.textContent =
        `${slides.length} family photos loaded`;

    } catch (error) {
      status.textContent =
        "Unable to load photos: " + error.message;

      counter.textContent = "0 / 12";

      console.error(error);
    }
  }

  loadHomepage();

})();