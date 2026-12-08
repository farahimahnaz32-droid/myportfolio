/* =========================================================
   PORTFOLIO SCRIPT (pseuda code)
   1.  Helpers
   2.  Theme (dark / light) with a circular wipe
   3.  Mobile menu
   4.  Header (shadow + hide on scroll) and active link
   5.  Hero: typing effect, skill bars, mouse movement
   6.  Counting numbers
   7.  Mouse light on cards and page glow
   8.  Scroll reveal for browsers without CSS support
   9.  Contact form
   10. Footer year
   ========================================================= */

(() => {
  "use strict";


  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const supportsViewTimeline =
    typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()");

  
  root.classList.add("js");

  function tween(duration, onUpdate, onDone) {
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3); 
    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      onUpdate(ease(t));
      if (t < 1) requestAnimationFrame(frame);
      else if (onDone) onDone();
    }
    requestAnimationFrame(frame);
  }

//theme
  const THEME_KEY = "theme";
  const themeToggle = $("#theme-toggle");

  function readSavedTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch { return null; }
  }

  function saveTheme(theme) {
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage blocked */ }
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }
  applyTheme(
    readSavedTheme() ||
      (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
  );

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      const change = () => { applyTheme(next); saveTheme(next); };

      if (reduceMotion) {
        change();
        return;
      }
      if (document.startViewTransition) {
        const rect = themeToggle.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const radius = Math.hypot(
          Math.max(x, innerWidth - x),
          Math.max(y, innerHeight - y)
        );

        const transition = document.startViewTransition(change);
        transition.ready.then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 650,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        });
        return;
      }
      root.classList.add("theme-transition");
      change();
      setTimeout(() => root.classList.remove("theme-transition"), 500);
    });
  }

  const menuButton = $("#menu-toggle");
  const navLinks = $("#nav-links");

  function setMenu(open) {
    if (!menuButton || !navLinks) return;
    navLinks.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (menuButton && navLinks) {
    menuButton.addEventListener("click", () =>
      setMenu(!navLinks.classList.contains("open"))
    );
    navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav")) setMenu(false);
    });
    matchMedia("(min-width: 861px)").addEventListener("change", (e) => {
      if (e.matches) setMenu(false);
    });
  }

  const header = $(".site-header");
  let lastY = window.scrollY;
  let ticking = false;

  function updateHeader() {
    const y = window.scrollY;
    const menuOpen = navLinks && navLinks.classList.contains("open");

    header.classList.toggle("is-scrolled", y > 10);

    if (y > 400 && y > lastY + 4 && !menuOpen) {
      header.classList.add("is-hidden");    
    } else if (y < lastY - 4 || y <= 400 || menuOpen) {
      header.classList.remove("is-hidden");  
    }

    lastY = y;
    ticking = false;
  }

  if (header) {
    updateHeader();
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateHeader);
        }
      },
      { passive: true }
    );
    header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
  }

  const sections = $$("main section[id]");
  const linkFor = (id) => $(`.nav-links a[href="#${id}"]`);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          $$(".nav-links a").forEach((a) => {
            a.classList.remove("active");
            a.removeAttribute("aria-current");
          });
          const link = linkFor(entry.target.id);
          if (link) {
            link.classList.add("active");
            link.setAttribute("aria-current", "true");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" } 
    );
    sections.forEach((section) => spy.observe(section));
  }

  const role = $(".hero-role");
  if (role && !reduceMotion) {
    const text = role.textContent.trim();

    role.style.minWidth = `${role.offsetWidth}px`;

    role.textContent = "";
    const readable = document.createElement("span");
    readable.className = "sr-only";
    readable.textContent = text;
    const typed = document.createElement("span");
    typed.className = "typed";
    typed.setAttribute("aria-hidden", "true");
    role.append(readable, typed);
    role.classList.add("typing");

    let i = 0;
    const type = () => {
      typed.textContent = text.slice(0, ++i);
      if (i < text.length) {
        setTimeout(type, 55);
      } else {
        setTimeout(() => role.classList.remove("typing"), 2500); // stop the caret
      }
    };
    setTimeout(type, 800);
  }
  if (!reduceMotion) {
    $$("meter").forEach((meter, index) => {
      const target = Number(meter.value);
      meter.value = 0;
      setTimeout(() => {
        tween(1400, (t) => { meter.value = target * t; });
      }, 1300 + index * 150);
    });
  }
  const hero = $(".hero");
  if (hero && canHover && !reduceMotion) {
    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", ((e.clientX - rect.left) / rect.width - 0.5).toFixed(3));
      hero.style.setProperty("--my", ((e.clientY - rect.top) / rect.height - 0.5).toFixed(3));
    });
    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--mx", 0);
      hero.style.setProperty("--my", 0);
    });
  }

  const counters = $$(".stat-number");

  if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const { target, suffix } = el._count;
          tween(1600, (t) => {
            el.textContent = Math.round(target * t) + suffix;
          });
          observer.unobserve(el);
        });
      },
      { threshold: 0.6 }
    );

    counters.forEach((el) => {
      const match = el.textContent.trim().match(/^(\d+)(.*)$/);
      if (!match) return;
      el._count = { target: Number(match[1]), suffix: match[2] };
      el.textContent = `0${match[2]}`;
      countObserver.observe(el);
    });
  }

  if (canHover && !reduceMotion) {
    // Light inside cards follows the pointer
    $$(".skill, .stat, .review").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--y", `${e.clientY - rect.top}px`);
      });
    });

  
    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    document.body.append(glow);

    let targetX = 0, targetY = 0, glowX = 0, glowY = 0, running = false;

    const follow = () => {
      glowX += (targetX - glowX) * 0.12;
      glowY += (targetY - glowY) * 0.12;
      glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
      if (Math.abs(targetX - glowX) > 0.5 || Math.abs(targetY - glowY) > 0.5) {
        requestAnimationFrame(follow);
      } else {
        running = false;
      }
    };

    window.addEventListener("pointermove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      glow.classList.add("visible");
      if (!running) {
        running = true;
        requestAnimationFrame(follow);
      }
    });
    document.addEventListener("pointerleave", () => glow.classList.remove("visible"));
  }

  if (!supportsViewTimeline && !reduceMotion && "IntersectionObserver" in window) {
    const groups = [
      [".section-title", ""],
      [".section-intro", ""],
      [".about-photo", "left"],
      [".about-text", "right"],
      [".stat", "scale"],
      [".skill", "scale"],
      [".project-card", ""],
      [".review", ""],
      [".contact-intro", "left"],
      [".contact-form", "right"],
    ];

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("in-view");
          observer.unobserve(el);
          
          const wait = 900 + parseFloat(el.style.getPropertyValue("--delay") || 0) * 1000;
          setTimeout(() => {
            el.removeAttribute("data-reveal");
            el.classList.remove("in-view");
            el.style.removeProperty("--delay");
          }, wait);
        });
      },
      { threshold: 0.15 }
    );

    groups.forEach(([selector, direction]) => {
      $$(selector).forEach((el, index) => {
        el.setAttribute("data-reveal", direction || "up");
        el.style.setProperty("--delay", `${(index % 4) * 0.08}s`);
        revealObserver.observe(el);
      });
    });
  }

  const form = $("#contact-form");
  const status = $("#form-status");

  if (form && status) {
    const fields = $$("input, textarea", form);

    const errorText = {
      name: "Please enter your name.",
      email: "Please enter a valid email address.",
      message: "Please write a short message.",
    };

    const isValid = (field) =>
      field.name === "email"
        ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())
        : field.value.trim().length > 0;

    fields.forEach((field) =>
      field.addEventListener("input", () => {
        if (isValid(field)) {
          field.classList.remove("invalid");
          field.removeAttribute("aria-invalid");
        }
      })
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      status.className = "form-status";
      fields.forEach((f) => f.classList.remove("invalid"));

      const invalid = fields.filter((f) => !isValid(f));
      void status.offsetWidth;

      if (invalid.length) {
        invalid.forEach((f) => {
          void f.offsetWidth;
          f.classList.add("invalid");
          f.setAttribute("aria-invalid", "true");
        });
        status.textContent = errorText[invalid[0].name];
        status.classList.add("error");
        invalid[0].focus();
        return;
      }

      const mail = $('.contact-list a[href^="mailto:"]');
      const to = mail ? mail.getAttribute("href").replace("mailto:", "") : "";
      const data = new FormData(form);
      const name = String(data.get("name")).trim();
      const email = String(data.get("email")).trim();
      const message = String(data.get("message")).trim();

      status.textContent = "Thanks! Your email app is opening with your message.";
      status.classList.add("success");

      const subject = encodeURIComponent(`Portfolio message from ${name}`);
      const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
      window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
      form.reset();
    });
  }

  if (year) year.textContent = new Date().getFullYear();
})();
