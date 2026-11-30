(function () {
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initLenis() {
    if (prefersReduced || typeof window.Lenis !== "function") return null;

    const lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -72 });
        }
      });
    });

    window.pdacekLenis = lenis;
    return lenis;
  }

  function animateElement(el, keyframes, options) {
    if (!el || prefersReduced) return;
    const M = window.Motion;
    if (M && typeof M.animate === "function") {
      return M.animate(el, keyframes, options);
    }
    // Native Web Animations API fallback with Framer-style spring easing
    const duration = (options?.duration ?? 0.55) * 1000;
    const delay = (options?.delay ?? 0) * 1000;
    const from = {};
    const to = {};
    if (keyframes.opacity) {
      from.opacity = keyframes.opacity[0];
      to.opacity = keyframes.opacity[1];
    }
    const fromTransforms = [];
    const toTransforms = [];
    if (keyframes.y) {
      fromTransforms.push(`translateY(${keyframes.y[0]}px)`);
      toTransforms.push(`translateY(${keyframes.y[1]}px)`);
    }
    if (keyframes.scale) {
      fromTransforms.push(`scale(${keyframes.scale[0]})`);
      toTransforms.push(`scale(${keyframes.scale[1]})`);
    }
    if (fromTransforms.length) {
      from.transform = fromTransforms.join(" ");
      to.transform = toTransforms.join(" ");
    }
    el.animate([from, to], {
      duration,
      delay,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "both"
    });
  }

  function animateStaggerGroup(elements, baseDelay = 0, step = 0.06) {
    const list = Array.from(elements || []);
    if (!list.length || prefersReduced) return;
    list.forEach((el, idx) => {
      animateElement(
        el,
        { opacity: [0, 1], y: [22, 0], scale: [0.97, 1] },
        {
          duration: 0.55,
          delay: baseDelay + Math.min(idx, 10) * step,
          easing: [0.22, 1, 0.36, 1]
        }
      );
    });
  }

  function initScrollProgress() {
    if (prefersReduced) return;
    let bar = document.querySelector(".scroll-progress-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "scroll-progress-bar";
      bar.setAttribute("aria-hidden", "true");
      document.body.appendChild(bar);
    }

    const M = window.Motion;
    if (M && typeof M.scroll === "function" && typeof M.animate === "function") {
      M.scroll(M.animate(bar, { scaleX: [0, 1] }, { ease: "linear" }));
      return;
    }

    const update = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      bar.style.transform = `scaleX(${progress})`;
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function initHeroEntrance() {
    if (prefersReduced) return;
    const heroTargets = document.querySelectorAll(
      ".hero-section .hero-badge, .hero-section h1, .hero-section .lead, .hero-section .search-wrapper, .hero-section .hero-stats"
    );
    if (heroTargets.length) {
      animateStaggerGroup(heroTargets, 0.05, 0.09);
    }
  }

  function initScrollReveals() {
    if (prefersReduced) return;

    const revealTargets = document.querySelectorAll("[data-animate]");
    if (!revealTargets.length) return;

    const M = window.Motion;
    if (M && typeof M.inView === "function") {
      revealTargets.forEach((el) => {
        el.style.opacity = "0";
        M.inView(
          el,
          () => {
            const delay = parseFloat(el.dataset.delay || "0");
            animateElement(
              el,
              { opacity: [0, 1], y: [26, 0], scale: [0.98, 1] },
              { duration: 0.6, delay, easing: [0.22, 1, 0.36, 1] }
            );
            el.style.opacity = "1";
          },
          { amount: 0.12 }
        );
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = parseFloat(el.dataset.delay || "0");
          animateElement(
            el,
            { opacity: [0, 1], y: [26, 0], scale: [0.98, 1] },
            { duration: 0.6, delay }
          );
          el.style.opacity = "1";
          observer.unobserve(el);
        });
      },
      { threshold: 0.12 }
    );

    revealTargets.forEach((el) => {
      el.style.opacity = "0";
      observer.observe(el);
    });
  }

  function initParallax() {
    if (prefersReduced) return;
    const M = window.Motion;
    const targets = document.querySelectorAll("[data-parallax]");
    if (!targets.length || !M || typeof M.scroll !== "function" || typeof M.animate !== "function") {
      return;
    }
    targets.forEach((el) => {
      M.scroll(M.animate(el, { y: [-12, 16] }), { target: el, offset: ["start end", "end start"] });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLenis();
    initScrollProgress();
    initHeroEntrance();
    initScrollReveals();
    initParallax();
  });

  window.pdacekMotion = {
    animateElement,
    animateStaggerGroup
  };
})();
