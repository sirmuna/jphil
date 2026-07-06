/* ==========================================================
   JPHIL ELECTRICAL — INTERACTIONS
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById("preloader");
  const preloaderProgress = document.getElementById("preloaderProgress");

  if (preloader && preloaderProgress && !prefersReducedMotion) {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          preloader.classList.add("is-hidden");
        }, 300);
      }
      preloaderProgress.style.width = progress + "%";
    }, 150);
  } else if (preloader) {
    preloader.classList.add("is-hidden");
  }

  /* ---------- Hero Particles (Electric charges following cursor) ---------- */
  const heroSection = document.querySelector(".hero");
  const particlesCanvas = document.getElementById("heroParticles");

  if (particlesCanvas && heroSection && !prefersReducedMotion) {
    const ctx = particlesCanvas.getContext("2d");
    let particles = [];
    let mouseX = 0;
    let mouseY = 0;

    const resizeCanvas = () => {
      const rect = heroSection.getBoundingClientRect();
      particlesCanvas.width = rect.width;
      particlesCanvas.height = rect.height;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    class Particle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 12 + 8;
        this.speedX = (Math.random() - 0.5) * 1.5;
        this.speedY = (Math.random() - 0.5) * 1.5;
        this.life = 1;
        this.decay = Math.random() * 0.015 + 0.008;
        this.color = Math.random() > 0.5 ? "#FFB020" : "#35D9C0";
        this.symbol = Math.random() > 0.5 ? "+" : "-";
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= this.decay;
        this.size *= 0.99;
      }

      draw() {
        ctx.font = `${this.size}px monospace`;
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.life;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(this.symbol, this.x, this.y);
        ctx.globalAlpha = 1;
      }
    }

    heroSection.addEventListener("mousemove", (e) => {
      const rect = heroSection.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;

      for (let i = 0; i < 3; i++) {
        particles.push(new Particle(mouseX, mouseY));
      }
    });

    const animateParticles = () => {
      ctx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);

      particles = particles.filter((p) => p.life > 0);

      particles.forEach((p) => {
        p.update();
        p.draw();
      });

      if (particles.length < 50) {
        particles.push(
          new Particle(
            Math.random() * particlesCanvas.width,
            Math.random() * particlesCanvas.height,
          ),
        );
      }

      requestAnimationFrame(animateParticles);
    };

    animateParticles();
  }

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Scroll progress bar (circuit current) ---------- */
  const scrollFill = document.getElementById("scrollFill");
  const updateScrollProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollFill) scrollFill.style.width = pct + "%";
  };

  /* ---------- Header scrolled state + back-to-top visibility ---------- */
  const header = document.getElementById("siteHeader");
  const toTopBtn = document.getElementById("toTop");

  const onScroll = () => {
    updateScrollProgress();
    if (window.scrollY > 40) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
    if (toTopBtn) {
      if (window.scrollY > 500) toTopBtn.classList.add("is-visible");
      else toTopBtn.classList.remove("is-visible");
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTopBtn?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });

  /* ---------- Mobile nav toggle ---------- */
  const burger = document.getElementById("burgerBtn");
  const mobileNav = document.getElementById("mobileNav");

  const closeMobileNav = () => {
    burger.classList.remove("is-open");
    mobileNav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  burger?.addEventListener("click", () => {
    const isOpen = mobileNav.classList.toggle("is-open");
    burger.classList.toggle("is-open", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  });

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileNav);
  });

  // Close mobile nav when clicking outside
  mobileNav?.addEventListener("click", (e) => {
    if (e.target === mobileNav) {
      closeMobileNav();
    }
  });

  /* ---------- Active nav link on scroll ---------- */
  const sections = [
    "top",
    "about",
    "services",
    "projects",
    "testimonials",
    "contact",
  ]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = document.querySelectorAll(".nav__link");

  const setActiveLink = () => {
    let currentId = sections[0]?.id;
    const scrollPos = window.scrollY + window.innerHeight * 0.3;
    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) currentId = sec.id;
    });
    navLinks.forEach((link) => {
      const match = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("is-active", match);
    });
  };
  window.addEventListener("scroll", setActiveLink, { passive: true });
  setActiveLink();

  /* ---------- Scroll-reveal (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute("data-reveal-delay") || 0;
            setTimeout(
              () => entry.target.classList.add("is-visible"),
              Number(delay),
            );
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Animated readout counters ---------- */
  const counters = document.querySelectorAll(".readout__num[data-count]");
  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute("data-count"), 10);
    const suffix = el.getAttribute("data-suffix") || "";
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = Math.round(target * eased);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(step);
  };

  if (prefersReducedMotion) {
    counters.forEach((el) => {
      el.textContent =
        el.getAttribute("data-count") + (el.getAttribute("data-suffix") || "");
    });
  } else {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 },
    );
    counters.forEach((el) => counterObserver.observe(el));
  }

  /* ---------- Testimonial dots (mobile carousel sync) ---------- */
  const track = document.getElementById("tTrack");
  const dotsWrap = document.getElementById("tDots");
  if (track && dotsWrap) {
    const cards = track.querySelectorAll(".t-card");
    cards.forEach((_, i) => {
      const dot = document.createElement("button");
      if (i === 0) dot.classList.add("is-active");
      dot.setAttribute("aria-label", `Go to testimonial ${i + 1}`);
      dot.addEventListener("click", () => {
        const card = cards[i];
        track.scrollTo({
          left: card.offsetLeft - track.offsetLeft,
          behavior: "smooth",
        });
      });
      dotsWrap.appendChild(dot);
    });

    const dots = dotsWrap.querySelectorAll("button");
    track.addEventListener(
      "scroll",
      () => {
        const scrollLeft = track.scrollLeft;
        let closestIndex = 0;
        let closestDist = Infinity;
        cards.forEach((card, i) => {
          const dist = Math.abs(
            card.offsetLeft - track.offsetLeft - scrollLeft,
          );
          if (dist < closestDist) {
            closestDist = dist;
            closestIndex = i;
          }
        });
        dots.forEach((d, i) =>
          d.classList.toggle("is-active", i === closestIndex),
        );
      },
      { passive: true },
    );
  }

  /* ---------- Smooth anchor scroll offset for sticky header ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href").slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;
      e.preventDefault();
      const offset = header.offsetHeight + 12;
      const top =
        targetEl.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });
});
