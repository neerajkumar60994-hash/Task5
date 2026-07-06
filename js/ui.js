import { escapeHtml } from "./utils.js";

const root = document.documentElement;
const body = document.body;
const themeKey = "nova-portfolio-theme";
const counterSelector = "[data-count]";

function getHeaderOffset() {
  const header = document.querySelector(".site-header");
  return header ? header.getBoundingClientRect().height : 0;
}

function smoothScrollTo(target) {
  if (!target) return;
  const targetTop = Math.max(target.getBoundingClientRect().top + window.scrollY - getHeaderOffset(), 0);
  window.scrollTo({ top: targetTop, behavior: "smooth" });
}

function getStoredTheme() {
  const stored = (() => {
    try {
      return localStorage.getItem(themeKey);
    } catch {
      return null;
    }
  })();

  if (stored === "light" || stored === "dark") {
    return stored;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function setTheme(theme, themeToggle) {
  if (!themeToggle) return;

  root.dataset.theme = theme;
  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    // Storage is optional, so keep the UI functional if it fails.
  }

  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.innerHTML = '<span class="theme-icon" aria-hidden="true"></span>';
}

function toggleMenu(navPanel, menuToggle, forceState) {
  if (!navPanel || !menuToggle) return;

  const open = typeof forceState === "boolean" ? forceState : !navPanel.classList.contains("is-open");
  navPanel.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

function animateCounter(el) {
  const target = Number(el.dataset.count || 0);
  const suffix = el.dataset.suffix || "";
  const duration = 1300;
  const startTime = performance.now();

  function frame(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const value = Math.round(target * progress);
    el.textContent = `${value}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}

function initRevealAnimations() {
  const revealItems = document.querySelectorAll(".reveal");
  const counters = document.querySelectorAll(counterSelector);

  if (!revealItems.length && !counters.length) return;

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    counters.forEach((counter) => animateCounter(counter));
    return;
  }

  const animatedCounters = new WeakSet();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      if (entry.target.matches(counterSelector) && !animatedCounters.has(entry.target)) {
        animatedCounters.add(entry.target);
        animateCounter(entry.target);
      } else {
        entry.target.classList.add("is-visible");
      }

      observer.unobserve(entry.target);
    });
  }, { threshold: 0.35 });

  revealItems.forEach((item) => observer.observe(item));
  counters.forEach((counter) => observer.observe(counter));
}

function initCarousel() {
  const carousel = document.querySelector("[data-carousel]");
  if (!carousel) return;

  const track = carousel.querySelector("[data-carousel-track]");
  const slides = track ? Array.from(track.children) : [];
  const prev = carousel.querySelector("[data-carousel-prev]");
  const next = carousel.querySelector("[data-carousel-next]");
  const dots = carousel.querySelector("[data-carousel-dots]");
  if (!track || !slides.length || !prev || !next || !dots) return;

  let index = 0;
  let intervalId;

  function render() {
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((slide, slideIndex) => slide.classList.toggle("is-active", slideIndex === index));
    Array.from(dots.children).forEach((dot, dotIndex) => dot.classList.toggle("is-active", dotIndex === index));
  }

  function goTo(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;
    render();
  }

  function stop() {
    if (intervalId) {
      window.clearInterval(intervalId);
      intervalId = undefined;
    }
  }

  function play() {
    stop();
    intervalId = window.setInterval(() => goTo(index + 1), 4500);
  }

  slides.forEach((_, slideIndex) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `Go to slide ${slideIndex + 1}`);
    dot.addEventListener("click", () => {
      goTo(slideIndex);
      play();
    });
    dots.appendChild(dot);
  });

  prev.addEventListener("click", () => {
    goTo(index - 1);
    play();
  });

  next.addEventListener("click", () => {
    goTo(index + 1);
    play();
  });

  carousel.addEventListener("mouseenter", stop);
  carousel.addEventListener("mouseleave", play);
  carousel.addEventListener("focusin", stop);
  carousel.addEventListener("focusout", play);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
    } else {
      play();
    }
  });

  render();
  play();
}

function initProjectModal() {
  const modal = document.querySelector("[data-modal]");
  const title = document.querySelector("[data-modal-title]");
  const description = document.querySelector("[data-modal-description]");
  const category = document.querySelector("[data-modal-category]");
  const image = document.querySelector("[data-modal-image]");
  const points = document.querySelector("[data-modal-points]");
  const projectTemplate = document.querySelector("#project-data");

  if (!modal || !title || !description || !category || !image || !points || !projectTemplate) return;

  const projectMap = new Map(
    Array.from(projectTemplate.content.querySelectorAll("[data-project-key]")).map((node) => [
      node.dataset.projectKey,
      {
        title: node.querySelector("h3")?.textContent ?? "",
        description: node.querySelector("p")?.textContent ?? "",
        points: Array.from(node.querySelectorAll("li")).map((item) => item.textContent ?? ""),
        image: node.querySelector("img")?.getAttribute("src") ?? "",
        imageAlt: node.querySelector("img")?.getAttribute("alt") ?? "",
      },
    ]),
  );

  function showModal(projectKey) {
    const data = projectMap.get(projectKey);
    if (!data) return;

    title.textContent = data.title;
    description.textContent = data.description;
    category.textContent = "Project details";
    image.src = data.image;
    image.alt = data.imageAlt;
    points.innerHTML = data.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("");
    modal.querySelector(".modal__close")?.setAttribute("aria-label", "Close project details");
    modal.querySelector(".modal__close")?.replaceChildren(document.createTextNode("×"));
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    body.style.overflow = "hidden";
    modal.querySelector(".modal__close")?.focus();
  }

  function hideModal() {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    body.style.overflow = "";
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-project]");
    if (trigger) {
      showModal(trigger.dataset.project || "");
      return;
    }

    if (event.target.closest("[data-modal-close]")) {
      hideModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      hideModal();
    }
  });
}

function validateName(value) {
  if (!value.trim()) return "Name is required.";
  if (value.trim().length < 2) return "Name should be at least 2 characters.";
  return "";
}

function validateEmail(value) {
  if (!value.trim()) return "Email is required.";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(value.trim())) return "Enter a valid email address.";
  return "";
}

function validatePhone(value) {
  if (!value.trim()) return "Phone number is required.";
  const phonePattern = /^[+\d][\d\s().-]{7,}$/;
  if (!phonePattern.test(value.trim())) return "Enter a valid phone number.";
  return "";
}

function validateMessage(value) {
  if (!value.trim()) return "Message is required.";
  if (value.trim().length < 20) return "Message should be at least 20 characters.";
  return "";
}

const validators = {
  name: validateName,
  email: validateEmail,
  phone: validatePhone,
  message: validateMessage,
};

function setFieldState(field, message) {
  const errorEl = document.querySelector(`[data-error-for="${field.id}"]`);
  field.classList.toggle("input-error", Boolean(message));
  field.setAttribute("aria-invalid", String(Boolean(message)));
  if (errorEl) {
    errorEl.textContent = message;
  }
}

function validateField(field) {
  const validator = validators[field.id];
  if (!validator) return true;
  const message = validator(field.value);
  setFieldState(field, message);
  return !message;
}

function validateForm(form) {
  if (!form) return true;
  return Array.from(form.elements)
    .filter((field) => field.matches("input, textarea"))
    .map((field) => validateField(field))
    .every(Boolean);
}

function initContactForm() {
  const form = document.querySelector("#contact-form");
  const formStatus = document.querySelector("#form-status");
  if (!form || !formStatus) return;

  const fields = Array.from(form.querySelectorAll("input, textarea"));
  fields.forEach((field) => {
    field.addEventListener("input", () => validateField(field));
    field.addEventListener("blur", () => validateField(field));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "";

    if (!validateForm(form)) {
      formStatus.textContent = "Please fix the highlighted fields before sending.";
      return;
    }

    formStatus.textContent = "Thanks! Your message looks ready to send.";
    form.reset();
    fields.forEach((field) => setFieldState(field, ""));
  });
}

function initThemeToggle() {
  const themeToggle = document.querySelector("[data-theme-toggle]");
  if (!themeToggle) return;

  const theme = getStoredTheme();
  setTheme(theme, themeToggle);

  themeToggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme, themeToggle);
  });
}

function updateBackToTop(backToTop) {
  if (!backToTop) return;
  backToTop.classList.toggle("is-visible", window.scrollY > 500);
}

function initNavigation() {
  const navPanel = document.querySelector("[data-nav-panel]");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const backToTop = document.querySelector("[data-back-to-top]");

  if (menuToggle) {
    menuToggle.addEventListener("click", () => toggleMenu(navPanel, menuToggle));
  }

  document.addEventListener("click", (event) => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;

    const targetId = anchor.getAttribute("href");
    const target = targetId ? document.querySelector(targetId) : null;
    if (target) {
      event.preventDefault();
      smoothScrollTo(target);
      toggleMenu(navPanel, menuToggle, false);
    }
  });

  document.addEventListener("click", (event) => {
    const navLink = event.target.closest(".site-nav a");
    if (!navLink || !navPanel || !menuToggle) return;
    if (window.matchMedia("(max-width: 900px)").matches) {
      toggleMenu(navPanel, menuToggle, false);
    }
  });

  window.addEventListener("scroll", () => updateBackToTop(backToTop), { passive: true });
  if (backToTop) {
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (navPanel && navPanel.classList.contains("is-open")) {
      toggleMenu(navPanel, menuToggle, false);
    }
  });
}

export {
  initCarousel,
  initContactForm,
  initNavigation,
  initProjectModal,
  initRevealAnimations,
  initThemeToggle,
};
