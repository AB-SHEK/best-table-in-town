(() => {
  // Optional URL query personalization:
  // ?name=Aanya&city=Mumbai&from=Abhishek&msg=Custom+birthday+note
  const params = new URLSearchParams(window.location.search);
  const friendName = (params.get("name") || "").trim();
  const city = (params.get("city") || "").trim();
  const fromName = (params.get("from") || "").trim();
  const customMsg = (params.get("msg") || "").trim();

  // Apply discreet personalization
  const cityLabel = document.getElementById("city-label");
  const headingCity = document.getElementById("heading-city");
  const mapCity = document.getElementById("map-city");
  const searchInput = document.getElementById("search-input");

  if (city) {
    cityLabel.textContent = city;
    headingCity.textContent = city;
    mapCity.textContent = `${city} · Downtown`;
    searchInput.value = `best restaurant in ${city}`;
    document.title = `TableScout — Best Restaurants in ${city}`;
  }

  const birthdayHeadline = document.getElementById("birthday-headline");
  const birthdayMessage = document.getElementById("birthday-message");
  const birthdaySignoff = document.getElementById("birthday-signoff");

  if (friendName) {
    birthdayHeadline.textContent = `Happy Birthday, ${friendName}!`;
  }
  if (customMsg) {
    birthdayMessage.textContent = customMsg;
  }
  if (fromName) {
    birthdaySignoff.textContent = `— ${fromName}`;
  }

  // Restaurant catalog (looks totally legit at first glance!)
  const restaurants = [
    {
      id: 1,
      rank: "#1 Tonight",
      name: "La Maison de Toi",
      cuisine: "Private Dining · Celebration Kitchen",
      price: "House Guest",
      rating: "5.0",
      reviews: "365+",
      distance: "0.0 mi away",
      status: "Open All Day",
      image: "assets/hero.jpg",
      tagBottom: "1 Exclusive Table Left",
      blurb: "Ranked #1 across every list tonight. Candlelit rooftop atmosphere, zero waitlist, and a chef's surprise dessert waiting for one very special guest.",
      badges: ["Editor's Pick", "Free Dessert", "Zero Stress"],
      filters: ["all", "open", "top", "dessert", "special"],
      featured: true,
      cta: "View table →",
      facts: {
        hours: "All Day Today",
        wait: "Instant Access",
        dress: "Main Character"
      },
      chefNote: "We're holding tonight's very best table exclusively for you. Tap below to confirm your reservation and reveal the menu."
    },
    {
      id: 2,
      rank: "#2",
      name: "Osteria Di Pasta",
      cuisine: "Handmade Italian · Wine Bar",
      price: "$$$",
      rating: "4.6",
      reviews: "1,284",
      distance: "0.7 mi away",
      status: "Open until 11 PM",
      image: "assets/pasta.jpg",
      tagBottom: "45 min wait",
      blurb: "Fresh truffle tagliatelle and warm marble tables. Consistently delicious, though regulars admit it still doesn't come close to tonight's #1 pick.",
      badges: ["Pasta", "Cozy"],
      filters: ["all", "open", "dessert"],
      featured: false,
      cta: "Details →",
      facts: {
        hours: "5 PM – 11 PM",
        wait: "45 min",
        dress: "Smart Casual"
      },
      chefNote: "Honestly? Our pasta is great, but even our kitchen agrees you belong at La Maison de Toi (#1) tonight."
    },
    {
      id: 3,
      rank: "#3",
      name: "Kumo Ramen Bar",
      cuisine: "Japanese · Counter Seating",
      price: "$$",
      rating: "4.5",
      reviews: "892",
      distance: "1.1 mi away",
      status: "Open until 10:30 PM",
      image: "assets/ramen.jpg",
      tagBottom: "Few seats left",
      blurb: "Rich 18-hour tonkotsu broth, jammy soft-boiled eggs, and moody walnut lighting. Great comfort food — save room for cake afterward.",
      badges: ["Late Night", "Broth Bar"],
      filters: ["all", "open"],
      featured: false,
      cta: "Details →",
      facts: {
        hours: "12 PM – 10:30 PM",
        wait: "30 min",
        dress: "Casual"
      },
      chefNote: "Our broth is simmering, no doubt — but tonight calls for something way more special than ramen. Check out #1!"
    },
    {
      id: 4,
      rank: "#4",
      name: "Ember & Sage",
      cuisine: "Wood-Fired Bistro · Cocktails",
      price: "$$$",
      rating: "4.7",
      reviews: "640",
      distance: "0.9 mi away",
      status: "Open until 12 AM",
      image: "assets/bistro.jpg",
      tagBottom: "Book ahead",
      blurb: "Blistered sourdough, charred citrus cocktails, and flickering candlelight. A solid runner-up whenever #1 isn't hosting someone's big day.",
      badges: ["Cocktails", "Candlelit"],
      filters: ["all", "open", "dessert"],
      featured: false,
      cta: "Details →",
      facts: {
        hours: "5:30 PM – 12 AM",
        wait: "25 min",
        dress: "Dressy Casual"
      },
      chefNote: "Plot twist: our bartender actually saved a confetti cannon for #1. You should definitely open that listing first."
    }
  ];

  // Elements
  const skeletonList = document.getElementById("skeleton-list");
  const resultsList = document.getElementById("results-list");
  const resultsSub = document.getElementById("results-sub");
  const searchToast = document.getElementById("search-toast");
  const searchForm = document.getElementById("search-form");
  const chips = Array.from(document.querySelectorAll(".chip"));
  const mapPins = Array.from(document.querySelectorAll(".map-pin"));

  const modal = document.getElementById("detail-modal");
  const modalContent = document.getElementById("modal-content");
  const modalClose = document.getElementById("modal-close");

  const checkingOverlay = document.getElementById("checking-overlay");
  const checkingTitle = document.getElementById("checking-title");
  const checkingSub = document.getElementById("checking-sub");

  const appSearch = document.getElementById("app-search");
  const appReveal = document.getElementById("app-reveal");
  const backToSearch = document.getElementById("back-to-search");

  const cakeStage = document.getElementById("cake-stage");
  const wishBtn = document.getElementById("wish-btn");
  const wishResult = document.getElementById("wish-result");
  const cakeHint = document.getElementById("cake-hint");
  const moreConfetti = document.getElementById("more-confetti");

  let currentFilter = "all";

  function renderCards(filterKey = "all") {
    const filtered = restaurants.filter((r) => r.filters.includes(filterKey));
    resultsSub.textContent = `${filtered.length} curated ${filtered.length === 1 ? "spot" : "spots"} found · Ranked by rating, atmosphere & tonight's vibe`;

    resultsList.innerHTML = filtered
      .map(
        (r) => `
      <button type="button" class="r-card ${r.featured ? "featured" : ""}" data-id="${r.id}">
        <div class="r-card-media">
          <img src="${r.image}" alt="${r.name}" loading="eager" />
          <span class="rank-badge">${r.rank}</span>
          <span class="card-tag-bottom">${r.tagBottom}</span>
        </div>
        <div class="r-card-body">
          <div>
            <div class="r-card-top">
              <div class="r-title-group">
                <h2>${r.name}</h2>
                <p class="r-meta">${r.cuisine} · ${r.price} · ${r.distance}</p>
              </div>
              <span class="rating-pill">★ ${r.rating}</span>
            </div>
            <p class="r-blurb" style="margin-top:10px;">${r.blurb}</p>
          </div>
          <div class="r-card-foot">
            <div class="r-badges">
              ${r.badges
                .map((b, i) => `<span class="mini-badge ${r.featured && i === 1 ? "special" : ""}">${b}</span>`)
                .join("")}
            </div>
            <span class="r-cta">${r.cta}</span>
          </div>
        </div>
      </button>
    `
      )
      .join("");

    resultsList.querySelectorAll(".r-card").forEach((card) => {
      const id = Number(card.dataset.id);
      card.addEventListener("click", () => openModal(id));
      card.addEventListener("mouseenter", () => highlightPin(id, true));
      card.addEventListener("mouseleave", () => highlightPin(id, false));
    });
  }

  function highlightPin(id, on) {
    const pin = mapPins.find((p) => Number(p.dataset.id) === id);
    if (!pin) return;
    pin.querySelector(".pin-dot").style.transform = on ? "scale(1.18)" : "";
  }

  function fakeLoad(ms, callback) {
    skeletonList.hidden = false;
    resultsList.hidden = true;
    setTimeout(() => {
      skeletonList.hidden = true;
      resultsList.hidden = false;
      callback();
    }, ms);
  }

  // Initial realistic load
  fakeLoad(550, () => renderCards("all"));

  // Filter chips
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      currentFilter = chip.dataset.filter;
      searchToast.hidden = true;
      fakeLoad(260, () => renderCards(currentFilter));
    });
  });

  // Search submit
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    searchToast.hidden = false;
    searchToast.textContent = q
      ? `Showing best matches for “${q}” — La Maison de Toi (#1) is still tonight's unbeatable pick.`
      : "Showing tonight's highest-rated tables near you.";
    chips.forEach((c) => c.classList.toggle("active", c.dataset.filter === "all"));
    currentFilter = "all";
    fakeLoad(420, () => renderCards("all"));
  });

  // Map pin clicks
  mapPins.forEach((pin) => {
    const id = Number(pin.dataset.id);
    pin.addEventListener("click", () => openModal(id));
    pin.addEventListener("mouseenter", () => {
      const card = resultsList.querySelector(`.r-card[data-id="${id}"]`);
      if (card) card.classList.add("is-highlighted");
    });
    pin.addEventListener("mouseleave", () => {
      const card = resultsList.querySelector(`.r-card[data-id="${id}"]`);
      if (card) card.classList.remove("is-highlighted");
    });
  });

  // Modal handling
  function openModal(id) {
    const r = restaurants.find((item) => item.id === id);
    if (!r) return;

    const actionsHtml = r.featured
      ? `
        <button type="button" id="reserve-btn" class="primary-btn">Reserve Your Table →</button>
        <p class="modal-fineprint">Free cancellation · Instant confirmation · No credit card required</p>
      `
      : `
        <button type="button" id="jump-to-best" class="primary-btn">Take me to #1 (La Maison de Toi) →</button>
        <button type="button" id="modal-dismiss" class="secondary-btn">Keep browsing</button>
      `;

    modalContent.innerHTML = `
      <div class="modal-hero">
        <img src="${r.image}" alt="${r.name}" />
        <div class="modal-hero-fade"></div>
        <span class="modal-hero-badge">${r.rank} · ★ ${r.rating} (${r.reviews})</span>
      </div>
      <div class="modal-body">
        <h2 id="modal-title">${r.name}</h2>
        <p class="modal-sub">${r.cuisine} · ${r.price} · ${r.distance}</p>
        <div class="modal-facts">
          <div class="fact-box">
            <small>Hours</small>
            <strong>${r.facts.hours}</strong>
          </div>
          <div class="fact-box">
            <small>Waitlist</small>
            <strong>${r.facts.wait}</strong>
          </div>
          <div class="fact-box">
            <small>Dress Code</small>
            <strong>${r.facts.dress}</strong>
          </div>
        </div>
        <div class="chef-note"><strong>Chef's Note:</strong> ${r.chefNote}</div>
        <div class="modal-actions">${actionsHtml}</div>
      </div>
    `;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");

    const reserveBtn = document.getElementById("reserve-btn");
    if (reserveBtn) {
      reserveBtn.addEventListener("click", startRevealSequence);
    }

    const jumpBtn = document.getElementById("jump-to-best");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => openModal(1));
    }

    const dismissBtn = document.getElementById("modal-dismiss");
    if (dismissBtn) {
      dismissBtn.addEventListener("click", closeModal);
    }
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  // Dramatic Reservation -> Birthday Reveal sequence
  function startRevealSequence() {
    closeModal();
    checkingTitle.textContent = "Checking tonight's availability...";
    checkingSub.textContent = "Reserving Table #1 just for you";
    checkingOverlay.classList.add("active");
    checkingOverlay.setAttribute("aria-hidden", "false");

    setTimeout(() => {
      checkingTitle.textContent = "Wait a second... table confirmed!";
      checkingSub.textContent = "Actually, this was never about dinner 😉";
    }, 850);

    setTimeout(() => {
      checkingOverlay.classList.remove("active");
      checkingOverlay.setAttribute("aria-hidden", "true");
      appSearch.hidden = true;
      appReveal.hidden = false;
      window.scrollTo({ top: 0, behavior: "instant" });
      document.title = friendName
        ? `Happy Birthday, ${friendName}! 🎉`
        : "Happy Birthday! 🎉";
      launchConfetti(170);
    }, 1750);
  }

  backToSearch.addEventListener("click", () => {
    appReveal.hidden = true;
    appSearch.hidden = false;
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = city
      ? `TableScout — Best Restaurants in ${city}`
      : "TableScout — Best Restaurants in Town";
  });

  // Interactive cake candles
  let candlesBlown = false;
  function blowOutCandles() {
    if (candlesBlown) {
      candlesBlown = false;
      cakeStage.classList.remove("blown");
      wishBtn.textContent = "Blow Out Candles ✨";
      cakeHint.textContent = "Relit! Make another wish anytime.";
      wishResult.hidden = true;
      return;
    }
    candlesBlown = true;
    cakeStage.classList.add("blown");
    wishBtn.textContent = "Relight Candles 🕯️";
    cakeHint.textContent = "All candles blown out!";
    wishResult.hidden = false;
    launchConfetti(120);
  }

  cakeStage.addEventListener("click", blowOutCandles);
  wishBtn.addEventListener("click", blowOutCandles);
  moreConfetti.addEventListener("click", () => launchConfetti(150));

  // ================= CANVAS CONFETTI ENGINE =================
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let animId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const colors = ["#D94826", "#D49A2A", "#1E6B52", "#F4A28E", "#FFE2A6", "#1C1917"];

  function launchConfetti(count = 140) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -15 - Math.random() * canvas.height * 0.25,
        w: 6 + Math.random() * 8,
        h: 4 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 4.2,
        vy: 2.5 + Math.random() * 4.5,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.2,
        opacity: 1
      });
    }
    if (!animId) tickConfetti();
  }

  function tickConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.y < canvas.height + 30 && p.opacity > 0.04);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.045;
      p.angle += p.spin;
      if (p.y > canvas.height * 0.78) {
        p.opacity -= 0.018;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (particles.length > 0) {
      animId = requestAnimationFrame(tickConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      animId = null;
    }
  }
})();
