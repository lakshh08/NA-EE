const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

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

  const message = [
    "Hi NA-EE, I’d like to request an appointment.",
    `Name: ${formData.get("name").trim()}`,
    `Service: ${serviceLabels[formData.get("service")]}`,
    `Preferred date: ${formattedDate}`,
    `Preferred time: ${formData.get("time")} IST`,
    "",
    "Please confirm availability.",
  ].join("\n");
  const whatsappUrl = new URL(`https://wa.me/${whatsappNumber}`);
  whatsappUrl.searchParams.set("text", message);

  formResult.replaceChildren();
  const heading = document.createElement("strong");
  heading.textContent = "Your request is ready";
  const details = document.createElement("span");
  details.textContent = `${serviceLabels[formData.get("service")]} · ${formattedDate} at ${formData.get("time")} IST. NA-EE will confirm availability in WhatsApp.`;
  const whatsappLink = document.createElement("a");
  whatsappLink.className = "button button-dark form-submit whatsapp-link";
  whatsappLink.href = whatsappUrl.toString();
  whatsappLink.target = "_blank";
  whatsappLink.rel = "noopener noreferrer";
  whatsappLink.textContent = "Open WhatsApp to send request";
  formResult.append(heading, details, whatsappLink);
  formResult.hidden = false;
  formResult.focus();
});
