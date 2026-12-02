const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

const revealGroups = [
  [".section-heading", ""],
  [".service-card", "reveal-delay"],
  [".step", "reveal-delay"],
  [".why-card", "reveal-delay"],
  [".booking-intro", ""],
  [".booking-panel", ""],
];

revealGroups.forEach(([selector, delayPrefix]) => {
  document.querySelectorAll(selector).forEach((element, index) => {
    element.classList.add("reveal");
    if (delayPrefix && index > 0) element.classList.add(`${delayPrefix}-${Math.min(index, 3)}`);
  });
});

const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
  : null;

document.querySelectorAll(".reveal").forEach((element) => {
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add("is-visible");
});

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.querySelector(".sr-only").textContent = isOpen ? "Close menu" : "Open menu";
  primaryNav.classList.toggle("is-open", isOpen);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

const bookingForm = document.querySelector("#booking-form");
const bookingDate = bookingForm.elements.date;
const formResult = document.querySelector("#form-result");
const whatsappNumber = "919805361432";

function clearFormResult() {
  formResult.replaceChildren();
  formResult.hidden = true;
}

bookingForm.addEventListener("input", clearFormResult);
bookingForm.addEventListener("change", clearFormResult);
const cityDateParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).formatToParts(new Date());
const istToday = Object.fromEntries(cityDateParts.map(({ type, value }) => [type, value]));
bookingDate.min = `${istToday.year}-${istToday.month}-${istToday.day}`;
document.querySelector("#current-year").textContent = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
}).format(new Date());

const serviceLabels = {
  classic: "The Classic Hair Cut + Beard — ₹150",
  "cut-finish": "Cut & Finish + D-tan — ₹499",
  beard: "Beard, sorted — ₹100",
};

document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    clearFormResult();
    bookingForm.elements.service.value = link.dataset.service;
  });
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) return;

  const formData = new FormData(bookingForm);
  const selectedDate = new Date(`${formData.get("date")}T12:00:00+05:30`);
  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(selectedDate);
  const [hours, minutes] = formData.get("time").split(":").map(Number);
  const formattedTime = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(2020, 0, 1, hours, minutes));

  const message = [
    "Hi NA-EE, I’d like to request an appointment.",
    `Name: ${formData.get("name").trim()}`,
    `Mobile number: +91 ${formData.get("mobile").trim()}`,
    `Service: ${serviceLabels[formData.get("service")]}`,
    `Preferred date: ${formattedDate}`,
    `Preferred time: ${formattedTime} IST`,
    "",
    "Please confirm availability.",
  ].join("\n");
  const whatsappUrl = new URL(`https://wa.me/${whatsappNumber}`);
  whatsappUrl.searchParams.set("text", message);

  clearFormResult();
  window.location.href = whatsappUrl.toString();
});
