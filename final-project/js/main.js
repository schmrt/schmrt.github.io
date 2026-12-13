// Marks the page as JS-enabled so CSS can hide things only JS can bring back
document.documentElement.classList.add("js");

// Mobile menu: the Menu button shows and hides the nav on small screens
(function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  const header = document.querySelector(".site-header");
  if (!toggle || !nav) return;

  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Close" : "Menu";
  }

  toggle.addEventListener("click", function () {
    setOpen(!nav.classList.contains("is-open"));
  });

  // Escape closes the menu and puts focus back on the button
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
})();

// Loader: play once per browser session, then lift away
(function () {
  const root = document.documentElement;
  const loader = document.getElementById("loader");
  if (!loader) return;

  let seen = false;
  try { seen = sessionStorage.getItem("loaderSeen") === "1"; } catch (e) {}

  if (seen) {
    root.classList.add("no-loader");
    return;
  }

  window.addEventListener("load", function () {
    setTimeout(function () {
      loader.classList.add("is-done");
      try { sessionStorage.setItem("loaderSeen", "1"); } catch (e) {}
    }, 1800);
  });
})();

// Fade elements in as they scroll into view
(function () {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-visible"); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  items.forEach(function (el, i) {
    el.style.transitionDelay = i * 100 + "ms";
    observer.observe(el);
  });
})();

// Photography: filter the gallery by category
(function () {
  const buttons = document.querySelectorAll(".filter");
  const items = document.querySelectorAll(".gallery__item");
  const status = document.getElementById("filter-status");
  if (!buttons.length) return;

  function applyFilter(category) {
    let shown = 0;
    items.forEach(function (item) {
      const match = category === "all" || item.dataset.category === category;
      item.hidden = !match;
      if (match) shown++;
    });
    buttons.forEach(function (button) {
      button.setAttribute("aria-pressed", button.dataset.filter === category ? "true" : "false");
    });
    status.textContent = "Showing " + shown + " photos";
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyFilter(button.dataset.filter);
    });
  });

  applyFilter("all");
})();

// Photography: open a photo larger, on a white mat, with previous/next
(function () {
  const dialog = document.getElementById("lightbox");
  const gallery = document.getElementById("gallery");
  if (!dialog || !gallery || typeof dialog.showModal !== "function") return;

  const mat = dialog.querySelector(".lightbox__mat");
  const caption = document.getElementById("lightbox-caption");
  const count = document.getElementById("lightbox-count");
  const image = document.createElement("img");
  mat.insertBefore(image, mat.firstChild);

  let links = [];
  let current = 0;

  // Only the photos the current filter shows
  function visibleLinks() {
    return Array.from(gallery.querySelectorAll(".gallery__item:not([hidden]) a"));
  }

  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    const thumb = link.querySelector("img");
    image.src = link.href;
    image.alt = thumb.alt;
    caption.textContent = link.parentElement.querySelector("figcaption").textContent;
    count.textContent = current + 1 + " / " + links.length;

    // Start loading the neighbors so next/previous feel instant
    [current + 1, current - 1].forEach(function (i) {
      const next = links[(i + links.length) % links.length];
      new Image().src = next.href;
    });
  }

  gallery.addEventListener("click", function (event) {
    const link = event.target.closest("a");
    if (!link) return;
    event.preventDefault();
    links = visibleLinks();
    show(links.indexOf(link));
    dialog.showModal();
    document.body.classList.add("no-scroll");
  });

  dialog.addEventListener("close", function () {
    document.body.classList.remove("no-scroll");
  });

  dialog.querySelector(".lightbox__close").addEventListener("click", function () { dialog.close(); });
  dialog.querySelector(".lightbox__prev").addEventListener("click", function () { show(current - 1); });
  dialog.querySelector(".lightbox__next").addEventListener("click", function () { show(current + 1); });

  // Clicking the dark area around the photo closes the viewer
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  // Arrow keys step through photos (Escape closes the dialog on its own)
  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  // Swipe left or right on touch screens
  let touchX = null;
  dialog.addEventListener("touchstart", function (event) {
    touchX = event.changedTouches[0].clientX;
  }, { passive: true });
  dialog.addEventListener("touchend", function (event) {
    if (touchX === null) return;
    const dx = event.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });
})();

// Footer year
(function () {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
