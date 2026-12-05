const header = document.querySelector(".site-header");
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

window.addEventListener("scroll", () => {
  header.classList.toggle("is-scrolled", window.scrollY > 8);
});

toggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
  });
});

const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...document.querySelectorAll(".nav a")];

const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle(
          "is-active",
          link.getAttribute("href") === `#${entry.target.id}`
        );
      });
    });
  },
  { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
);

sections.forEach((section) => spy.observe(section));

document.documentElement.classList.add("js");

const popTargets = document.querySelectorAll(
  ".section-title, .now-card, .principle-list li, .job, .case, .skill-table, .contact-panel"
);

const popper = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      popper.unobserve(entry.target);
    });
  },
  { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
);

popTargets.forEach((el) => {
  el.classList.add("pop-in");
  popper.observe(el);
});

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

const carousel = document.querySelector("[data-flow-carousel]");
if (carousel) {
  const slides = [...carousel.querySelectorAll("[data-flow-slide]")];
  const selectors = [...carousel.querySelectorAll("[data-flow-select]")];
  let currentSlide = 0;
  let timer;

  function showSlide(index) {
    currentSlide = index;
    slides.forEach((slide, position) => {
      slide.hidden = position !== index;
      slide.setAttribute("aria-hidden", String(position !== index));
      selectors[position].setAttribute("aria-pressed", String(position === index));
    });
  }

  function updatePlayback() {
    clearInterval(timer);
    if (!document.hidden) {
      timer = setInterval(() => showSlide((currentSlide + 1) % slides.length), 4000);
    }
  }

  selectors.forEach((button, index) => {
    button.addEventListener("click", () => {
      showSlide(index);
      updatePlayback();
    });
  });

  document.addEventListener("visibilitychange", updatePlayback);

  showSlide(0);
  carousel.classList.add("is-ready");
  carousel.querySelector(".flow-controls").hidden = false;
  updatePlayback();
}

const form = document.querySelector("#reach-out");
const statusEl = document.querySelector("[data-form-status]");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!statusEl) return;

  const endpoint = form.getAttribute("action") || "";
  if (endpoint.includes("YOUR_FORM_ID")) {
    statusEl.classList.add("is-error");
    statusEl.textContent =
      "The form is not connected yet. Add a Formspree ID in index.html to receive messages.";
    return;
  }

  statusEl.classList.remove("is-error");
  statusEl.textContent = "Sending…";

  const submit = form.querySelector('button[type="submit"]');
  submit?.setAttribute("disabled", "true");

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form),
    });

    if (!response.ok) throw new Error("Request failed");

    form.reset();
    statusEl.textContent = "Sent. I will get back to you by email.";
  } catch {
    statusEl.classList.add("is-error");
    statusEl.textContent = "Could not send. Try again, or reach me on LinkedIn.";
  } finally {
    submit?.removeAttribute("disabled");
  }
});
