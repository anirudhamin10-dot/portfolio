document.documentElement.classList.add("has-js");

// Loading screen: fade it out once the page has loaded (never longer than 2.5 s)
const root = document.documentElement;
if (root.classList.contains("is-loading")) {
  const started = performance.now();
  const done = () => {
    const wait = Math.max(0, 500 - (performance.now() - started));
    setTimeout(() => {
      root.classList.add("is-loaded");
      setTimeout(() => root.classList.remove("is-loading", "is-loaded"), 700);
    }, wait);
  };
  if (document.readyState === "complete") done();
  else {
    let fired = false;
    const once = () => { if (!fired) { fired = true; done(); } };
    window.addEventListener("load", once);
    setTimeout(once, 2500);
  }
}

// Mobile menu
const menu = document.getElementById("menu");
const toggle = document.querySelector(".nav__toggle");

if (menu && toggle) {
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

// Nav turns solid after scrolling, and a thin red line tracks page progress
const nav = document.querySelector(".nav");

if (nav) {
  const bar = document.createElement("span");
  bar.className = "progress";
  bar.setAttribute("aria-hidden", "true");
  nav.querySelector(".nav__bar").appendChild(bar);

  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
    bar.style.setProperty("--p", max > 0 ? Math.min(window.scrollY / max, 1).toFixed(4) : 0);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
}

// Fade and slide content up as it scrolls into view
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !reduceMotion) {
  const targets = document.querySelectorAll([
    "main .title", "main .section .lede", ".spec__row", ".steps li", ".tile", ".slider", ".job",
    ".skills > div", ".pair > div", ".fig", ".stat", ".result", ".split > div", ".tbl-wrap",
    ".bars", ".mail", ".links", ".phead__media", ".next__link", ".more", ".prose", ".crumb",
    ".phead__actions", ".about > div"
  ].join(","));

  document.documentElement.classList.add("js");

  // Stagger siblings that enter together
  const groups = new Map();
  targets.forEach((el) => {
    if (el.closest(".hero")) return;
    el.classList.add("reveal");
    const parent = el.parentElement;
    const i = groups.get(parent) || 0;
    groups.set(parent, i + 1);
    el.style.setProperty("--d", `${Math.min(i, 5) * 0.08}s`);
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
}

// Click a figure to see it larger (only on pages that have the viewer)
const viewer = document.getElementById("viewer");

if (viewer) {
  const viewerImg = viewer.querySelector(".viewer__img");
  const viewerCap = viewer.querySelector(".viewer__cap");

  document.querySelectorAll(".fig__open").forEach((button) => {
    button.addEventListener("click", () => {
      const img = button.querySelector("img");
      viewerImg.src = img.currentSrc || img.src;
      viewerImg.alt = img.alt;
      viewerCap.textContent = button.closest("figure").querySelector("figcaption").textContent;
      viewer.showModal();
    });
  });

  viewer.addEventListener("click", (event) => {
    if (event.target === viewer || event.target.closest(".viewer__close")) viewer.close();
  });
}

// Slider for the smaller projects: arrows, dots with a progress ring, autoplay that pauses on hover or focus
document.querySelectorAll(".slider").forEach((slider) => {
  const slides = [...slider.querySelectorAll(".slide")];
  const dotsBox = slider.querySelector(".slider__dots");
  if (slides.length < 2 || !dotsBox) return;

  const ms = 6500;
  slider.style.setProperty("--slide-ms", `${ms}ms`);
  if (reduceMotion) slider.classList.add("is-static");

  const dots = slides.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "slider__dot";
    b.setAttribute("aria-label", `Show project ${i + 1}`);
    b.innerHTML = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle class="ring-bg" cx="11" cy="11" r="9.5"/><circle class="ring" cx="11" cy="11" r="9.5"/></svg>';
    b.addEventListener("click", () => { show(i); });
    dotsBox.appendChild(b);
    return b;
  });

  let current = 0;

  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      const on = k === current;
      s.classList.toggle("is-active", on);
      s.setAttribute("aria-hidden", String(!on));
      s.inert = !on;
    });
    dots.forEach((d, k) => {
      d.classList.toggle("is-active", k === current);
      d.setAttribute("aria-current", k === current ? "true" : "false");
      // restart the ring animation
      const ring = d.querySelector(".ring");
      ring.style.animation = "none";
      void ring.getBoundingClientRect();
      ring.style.animation = "";
    });
  }

  // The active dot's ring animation is the timer: when it finishes, move on.
  // Hover or focus pauses the ring (CSS), and so pauses the slider too.
  dots.forEach((d) => {
    d.querySelector(".ring").addEventListener("animationend", () => {
      if (!reduceMotion && d.classList.contains("is-active")) show(current + 1);
    });
  });

  slider.querySelector(".slider__arrow--prev").addEventListener("click", () => show(current - 1));
  slider.querySelector(".slider__arrow--next").addEventListener("click", () => show(current + 1));

  const pause = () => slider.classList.add("is-paused");
  const resume = () => slider.classList.remove("is-paused");
  slider.addEventListener("mouseenter", pause);
  slider.addEventListener("mouseleave", resume);
  slider.addEventListener("focusin", pause);
  slider.addEventListener("focusout", resume);

  // Swipe on touch screens
  let x0 = null;
  slider.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  show(0);
});

// Highlight the top-bar link for the section on screen (home page only)
if (document.getElementById("about") && "IntersectionObserver" in window) {
  const alias = { projects: "rover", more: "rover" };
  const links = document.querySelectorAll(".nav__link");
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = alias[e.target.id] || e.target.id;
      links.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === `#${id}`));
    });
  }, { rootMargin: "-45% 0px -54% 0px" });
  document.querySelectorAll(".stage, main section[id]").forEach((s) => spy.observe(s));
}
