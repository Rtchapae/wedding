(() => {
  const WEDDING_DATE = new Date("2027-03-20T12:00:00");
  const MUSIC_SRC = "assets/music.mp3";
  const MUSIC_VOLUME = 0.45;

  const body = document.body;
  const openBtn = document.getElementById("openInvite");
  const invite = document.getElementById("invite");
  const form = document.getElementById("rsvpForm");
  const thanks = document.getElementById("rsvpThanks");
  const audio = document.getElementById("music");
  const musicToggle = document.getElementById("musicToggle");

  let inviteOpened = false;

  function setMusicUi(playing) {
    if (!musicToggle) return;
    musicToggle.hidden = false;
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicToggle.setAttribute(
      "aria-label",
      playing ? "Выключить музыку" : "Включить музыку"
    );
  }

  function warmMusic() {
    if (!audio) return;
    audio.volume = MUSIC_VOLUME;
    audio.preload = "auto";
    if (!audio.src.endsWith(MUSIC_SRC) && !audio.currentSrc) {
      audio.src = MUSIC_SRC;
    }
    try {
      audio.load();
    } catch {
      /* ignore */
    }
  }

  function startMusic() {
    if (!audio) return;
    audio.volume = MUSIC_VOLUME;
    const play = () =>
      audio
        .play()
        .then(() => setMusicUi(true))
        .catch(() => setMusicUi(false));

    if (audio.readyState >= 2) {
      play();
      return;
    }

    const onReady = () => {
      audio.removeEventListener("canplay", onReady);
      play();
    };
    audio.addEventListener("canplay", onReady);
    play();
  }

  function toggleMusic() {
    if (!audio) return;
    if (audio.paused) {
      startMusic();
    } else {
      audio.pause();
      setMusicUi(false);
    }
  }

  function openInvite() {
    if (!invite || inviteOpened) return;
    inviteOpened = true;
    startMusic();

    openBtn?.classList.add("is-hidden");
    invite.hidden = false;
    invite.classList.add("is-open");
    body.classList.remove("is-locked");

    requestAnimationFrame(() => {
      invite.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    observeReveals();
  }

  warmMusic();
  window.addEventListener("load", warmMusic, { once: true });

  function updateCountdown() {
    const now = new Date();
    let diff = Math.max(0, WEDDING_DATE.getTime() - now.getTime());

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * 1000 * 60 * 60 * 24;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * 1000 * 60 * 60;
    const minutes = Math.floor(diff / (1000 * 60));
    diff -= minutes * 1000 * 60;
    const seconds = Math.floor(diff / 1000);

    const map = { days, hours, minutes, seconds };
    Object.entries(map).forEach(([unit, value]) => {
      const el = document.querySelector(`[data-unit="${unit}"]`);
      if (el) el.textContent = String(value).padStart(2, "0");
    });
  }

  function observeReveals() {
    const nodes = document.querySelectorAll(
      ".section, .photo-break, .invite-hero, .footer"
    );
    nodes.forEach((node) => node.classList.add("reveal"));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    const photoIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            photoIo.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "12% 0px -4% 0px" }
    );

    nodes.forEach((node) => {
      if (node.classList.contains("photo-break")) photoIo.observe(node);
      else io.observe(node);
    });
  }

  // pointerdown — сразу в жесте пользователя, без ожидания click
  openBtn?.addEventListener("pointerdown", openInvite, { passive: true });
  openBtn?.addEventListener("click", openInvite);
  musicToggle?.addEventListener("click", toggleMusic);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && audio && !audio.paused) {
      audio.pause();
      setMusicUi(false);
    }
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const payload = {
      attendance: data.get("attendance"),
      guests: data.get("guests"),
      note: data.get("note"),
      submittedAt: new Date().toISOString(),
    };

    try {
      const prev = JSON.parse(localStorage.getItem("wedding-rsvp") || "[]");
      prev.push(payload);
      localStorage.setItem("wedding-rsvp", JSON.stringify(prev));
    } catch {
      /* ignore storage errors */
    }

    form.reset();
    if (thanks) {
      thanks.hidden = false;
    }
  });

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();
