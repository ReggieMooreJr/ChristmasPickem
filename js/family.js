/* Shared family.js v5: homepage, Secret Santa, Christmas Deals */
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


/* SECRET SANTA */
(() => {
  "use strict";
  if (!document.getElementById("participant-form")) return;

  const storageKey = "mooreRoss.secretSanta.v1";

  let state = {
    participants: [],
    assignments: []
  };

  try {
    const saved = JSON.parse(
      localStorage.getItem(storageKey)
    );

    if (saved &&
        Array.isArray(saved.participants) &&
        Array.isArray(saved.assignments)) {
      state = saved;
    }
  } catch (error) {
    console.warn("Unable to load saved draw", error);
  }

  const get = id => document.getElementById(id);

  function save() {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(state)
      );
      return true;
    } catch (error) {
      get("draw-status").textContent =
        "Browser storage unavailable. Keep this page open.";
      return false;
    }
  }

  function render() {
    const list = get("participant-list");
    const select = get("reveal-name");
    const locked = state.assignments.length > 0;

    list.replaceChildren();
    select.replaceChildren(
      new Option("Select your name", "")
    );

    state.participants.forEach(name => {
      const item = document.createElement("li");
      item.textContent = name;
      list.appendChild(item);

      select.add(new Option(name, name));
    });

    get("participant-count").textContent =
      `${state.participants.length} participants`;

    get("participant-name").disabled = locked;

    get("participant-form")
      .querySelector("button").disabled = locked;

    get("draw-button").disabled =
      locked || state.participants.length < 2;

    get("reveal-button").disabled = !locked;
    get("assignment").textContent = "";

    get("draw-status").textContent = locked
      ? "Assignments generated. Select your name."
      : "Add at least two participants to begin.";
  }

  get("participant-form").addEventListener(
    "submit", event => {
      event.preventDefault();

      if (state.assignments.length) return;

      const input = get("participant-name");
      const name = input.value.trim();

      if (!name) return;

      const duplicate = state.participants.some(
        person =>
          person.toLowerCase() === name.toLowerCase()
      );

      if (duplicate) {
        alert("This participant already exists.");
        return;
      }

      state.participants.push(name);
      input.value = "";
      render();
      save();
    }
  );

  get("draw-button").addEventListener(
    "click", () => {

      if (state.assignments.length) return;

      if (state.participants.length < 2) {
        alert("At least two participants are required.");
        return;
      }

      const shuffled = [...state.participants];

      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
          [shuffled[j], shuffled[i]];
      }

      state.assignments = shuffled.map(
        (name, index) => ({
          giver: name,
          receiver:
            shuffled[(index + 1) % shuffled.length]
        })
      );

      render();
      save();
    }
  );

  get("reveal-button").addEventListener(
    "click", () => {

      const name = get("reveal-name").value;

      const match = state.assignments.find(
        entry => entry.giver === name
      );

      get("assignment").textContent = match
        ? `🎁 You are shopping for ${match.receiver}!`
        : "Select your name first.";
    }
  );

  get("hide-button").addEventListener(
    "click", () => {
      get("assignment").textContent = "";
      get("reveal-name").value = "";
    }
  );

  get("reveal-name").addEventListener(
    "change", () => {
      get("assignment").textContent = "";
    }
  );

  get("reset-button").addEventListener(
    "click", () => {

      if (!confirm(
        "Delete all participants and assignments?"
      )) return;

      state = {
        participants: [],
        assignments: []
      };

      render();
      save();
    }
  );

  render();

})();

/* CHRISTMAS DEALS */
(() => {
  "use strict";
  if (!document.getElementById("gift-cards")) return;

  const gifts = [
    {
      name: "Wireless Earbuds",
      emoji: "🎧",
      price: "$10–$19",
      description: "Music, podcasts and everyday listening.",
      search: "wireless bluetooth earbuds"
    },
    {
      name: "Mini Bluetooth Speaker",
      emoji: "🔊",
      price: "$8–$18",
      description: "Portable music for family gatherings.",
      search: "mini bluetooth speaker"
    },
    {
      name: "LED Strip Lights",
      emoji: "💡",
      price: "$5–$15",
      description: "Add color to bedrooms and gaming spaces.",
      search: "LED RGB strip lights"
    },
    {
      name: "Insulated Tumbler",
      emoji: "☕",
      price: "$8–$18",
      description: "Keep your favorite drinks hot or cold.",
      search: "insulated stainless steel tumbler"
    },
    {
      name: "Portable Charger",
      emoji: "🔋",
      price: "$10–$19",
      description: "Extra battery power while traveling.",
      search: "portable phone power bank"
    },
    {
      name: "Mini Massager",
      emoji: "💆",
      price: "$8–$19",
      description: "A relaxing gift for the holidays.",
      search: "mini handheld massager"
    },
    {
      name: "Adjustable Phone Stand",
      emoji: "📱",
      price: "$4–$12",
      description: "Useful for video calls and watching videos.",
      search: "adjustable desktop phone stand"
    },
    {
      name: "Cozy Slippers",
      emoji: "🧦",
      price: "$7–$18",
      description: "Stay comfortable on cold winter mornings.",
      search: "warm cozy house slippers"
    },
    {
      name: "Family Card Game",
      emoji: "🃏",
      price: "$5–$15",
      description: "Bring everyone together for game night.",
      search: "family party card games"
    },
    {
      name: "Winter Accessories",
      emoji: "🧤",
      price: "$5–$15",
      description: "Warm hats, scarves and winter gloves.",
      search: "winter hat gloves scarf gift set"
    }
  ];

  const container = document.getElementById("gift-cards");

  gifts.forEach((gift, index) => {

    const card = document.createElement("article");
    card.className = "card";

    const image = document.createElement("div");
    image.className = "card-image";
    image.textContent = gift.emoji;
    image.setAttribute("aria-hidden", "true");

    const body = document.createElement("div");
    body.className = "card-body";

    const title = document.createElement("h3");
    title.textContent = `${index + 1}. ${gift.name}`;

    const price = document.createElement("h3");
    price.textContent = `Target: ${gift.price}`;

    const description = document.createElement("p");
    description.textContent = gift.description;

    const link = document.createElement("a");
    link.className = "open";

    const url = new URL(
      "https://www.temu.com/search_result.html"
    );

    url.searchParams.set("search_key", gift.search);

    link.href = url.toString();
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Shop on Temu ↗";

    link.setAttribute(
      "aria-label",
      `Search Temu for ${gift.name} (opens new tab)`
    );

    body.append(title, price, description, link);
    card.append(image, body);
    container.appendChild(card);
  });

})();
