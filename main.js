// Point this at a CRM webhook when the site goes live. Leave it empty for the preview.
const WEBHOOK_URL = "";

const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());

const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");

function setNav(open) {
  nav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "Close" : "Menu";
}

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    setNav(!nav.classList.contains("is-open"));
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setNav(false);
  });
}

document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    const select = document.getElementById("service");
    const value = link.getAttribute("data-service");
    if (!select || !value) return;
    const match = [...select.options].some((option) => option.value === value);
    if (match) select.value = value;
  });
});

const form = document.getElementById("quote-form");
const note = document.getElementById("form-note");
const bar = document.getElementById("mobile-bar");
const quote = document.getElementById("quote");

if (WEBHOOK_URL && note) {
  note.hidden = true;
}

if (bar && quote && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      bar.classList.toggle("is-hidden", entry.isIntersecting);
    },
    { threshold: 0.12 }
  );
  observer.observe(quote);
}

if (bar && form) {
  form.addEventListener("focusin", () => bar.classList.add("is-hidden"));
  form.addEventListener("focusout", () => {
    if (!quote || !quote.getBoundingClientRect) return;
    const rect = quote.getBoundingClientRect();
    const onScreen = rect.top < window.innerHeight && rect.bottom > 0;
    bar.classList.toggle("is-hidden", onScreen);
  });
}

if (form && note) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());

    if (!WEBHOOK_URL) {
      note.hidden = false;
      note.textContent =
        "Nothing was sent. This preview is not connected to a form handler yet. Call 780-465-1690.";
      return;
    }

    const submitButton = form.querySelector('[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    note.hidden = false;
    note.textContent = "Sending…";

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "tiger-electric-preview", ...data }),
      });
      if (!response.ok) throw new Error("Request failed");
      form.reset();
      note.textContent = "Request sent. For an electrical emergency, call 780-465-1690.";
    } catch {
      note.textContent = "The form could not be sent. Call 780-465-1690.";
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
