// Initialize EmailJS and handle navigation + form behavior

// Replace these with your actual EmailJS values.
// You get them from the EmailJS dashboard after creating a service + template.
const EMAILJS_SERVICE_ID = "enuti_123";
const EMAILJS_TEMPLATE_ID = "template_43r3j8l";
const EMAILJS_PUBLIC_KEY = "D1O-rfTxCTDjC5S2h";

// Initialize EmailJS as soon as the script loads
// This is required before calling emailjs.send or emailjs.sendForm.
(function () {
  // Guard in case the EmailJS library fails to load
  if (typeof emailjs !== "undefined") {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  } else {
    console.error("EmailJS SDK failed to load.");
  }
})();

document.addEventListener("DOMContentLoaded", () => {
  const yearSpan = document.getElementById("year");
  const form = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const timeInput = document.getElementById("time");
  const navToggle = document.querySelector(".nav__toggle");
  const navLinks = document.querySelector(".nav__links");

  // Set current year in footer
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // Mobile navigation toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.classList.toggle("nav__links--open");
    });

    // Close nav menu when a link is clicked (mobile UX)
    navLinks.addEventListener("click", (event) => {
      if (event.target.tagName.toLowerCase() === "a") {
        navLinks.classList.remove("nav__links--open");
      }
    });
  }

  // Helper: basic form validation before sending to EmailJS
  function validateForm() {
    let isValid = true;

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const messageInput = document.getElementById("message");

    const nameError = document.querySelector('[data-error-for="name"]');
    const emailError = document.querySelector('[data-error-for="email"]');
    const messageError = document.querySelector('[data-error-for="message"]');

    // Reset error messages
    [nameError, emailError, messageError].forEach((el) => {
      if (el) el.textContent = "";
    });

    // Name
    if (!nameInput.value.trim()) {
      isValid = false;
      if (nameError) {
        nameError.textContent = "Please enter your name.";
      }
    }

    // Email (very simple validation)
    const emailValue = emailInput.value.trim();
    if (!emailValue) {
      isValid = false;
      if (emailError) {
        emailError.textContent = "Please enter your email address.";
      }
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      isValid = false;
      if (emailError) {
        emailError.textContent = "Please enter a valid email address.";
      }
    }

    // Message
    if (!messageInput.value.trim()) {
      isValid = false;
      if (messageError) {
        messageError.textContent = "Please enter a short message.";
      }
    }

    return isValid;
  }

  // Show feedback text under the form
  function setFormStatus(message, type = "info") {
    if (!formStatus) return;
    formStatus.textContent = message;

    if (type === "success") {
      formStatus.style.color = "#4ade80";
    } else if (type === "error") {
      formStatus.style.color = "#fca5a5";
    } else {
      formStatus.style.color = "";
    }
  }

  // Handle EmailJS submission
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      // Front-end validation
      const isValid = validateForm();
      if (!isValid) {
        setFormStatus("Please correct the highlighted fields.", "error");
        return;
      }

      // Populate {{time}} for your EmailJS template
      if (timeInput) {
        timeInput.value = new Date().toLocaleString(undefined, {
          year: "numeric",
          month: "short",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        });
      }

      // Prevent duplicate submissions
      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
      }
      setFormStatus("Sending your message...", "info");

      // Extra guard if EmailJS script did not load correctly
      if (typeof emailjs === "undefined") {
        console.error("EmailJS is not available.");
        setFormStatus(
          "Unable to send message right now. Please try again later or email me directly.",
          "error"
        );
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = "Send Message";
        }
        return;
      }

      // Send using EmailJS's sendForm helper
      emailjs
        .sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
        .then(() => {
          setFormStatus("Thank you! Your message has been sent successfully.", "success");
          form.reset();
        })
        .catch((error) => {
          console.error("EmailJS error:", error);
          setFormStatus(
            "Something went wrong while sending your message. Please try again or email me directly.",
            "error"
          );
        })
        .finally(() => {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Send Message";
          }
        });
    });
  }
});