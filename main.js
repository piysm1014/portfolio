const header = document.querySelector("#header");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");
const form = document.querySelector("#contact-form");
const success = document.querySelector(".form-success");
const messageField = document.querySelector("#message");

function closeNav() {
  header.classList.remove("is-open");
  toggle.setAttribute("aria-expanded", "false");
}

toggle.addEventListener("click", () => {
  const open = header.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
});

nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeNav();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("is-open")) {
    closeNav();
    toggle.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!header.classList.contains("is-open")) return;
  if (!header.contains(event.target)) closeNav();
});

window.addEventListener("resize", () => {
  if (window.innerWidth >= 800) closeNav();
});

function syncHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 8);
}

syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16 }
  );

  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-in"));
}

function setError(id, text) {
  const field = document.querySelector(`#${id}`).closest(".field");
  const error = document.querySelector(`#${id}-error`);
  error.textContent = text;
  error.hidden = !text;
  field.classList.toggle("is-invalid", Boolean(text));
  document.querySelector(`#${id}`).setAttribute("aria-invalid", text ? "true" : "false");
  if (text) document.querySelector(`#${id}`).setAttribute("aria-describedby", `${id}-error`);
}

function validate() {
  const name = document.querySelector("#name").value.trim();
  const email = document.querySelector("#email").value.trim();
  const message = messageField.value.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  setError("name", name ? "" : "이름을 입력해 주세요.");
  setError("email", emailOk ? "" : "이메일 형식을 확인해 주세요.");
  setError("message", message.length >= 10 ? "" : "메시지를 10자 이상 입력해 주세요.");

  return Boolean(name && emailOk && message.length >= 10);
}

document.querySelectorAll("[data-inquiry]").forEach((button) => {
  button.addEventListener("click", () => {
    const title = button.dataset.inquiry;
    messageField.value = `${title} 작업에 대해 이야기를 나누고 싶습니다.`;
    success.hidden = true;
    form.hidden = false;
    document.querySelector("#contact").scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
    });
    messageField.focus();
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validate()) {
    const invalid = form.querySelector(".is-invalid input, .is-invalid textarea");
    if (invalid) invalid.focus();
    return;
  }

  const name = document.querySelector("#name").value.trim();
  const email = document.querySelector("#email").value.trim();
  const message = messageField.value.trim();

  success.querySelector(".success-body").textContent =
    `${name}님, 남겨 주신 내용을 이 화면에서 확인했습니다.\n${email}\n\n${message}\n\n데모 사이트라 서버로는 전송하지 않았습니다.`;

  form.hidden = true;
  success.hidden = false;
});

document.querySelector("#reset-form").addEventListener("click", () => {
  form.reset();
  ["name", "email", "message"].forEach((id) => setError(id, ""));
  success.hidden = true;
  form.hidden = false;
  document.querySelector("#name").focus();
});
