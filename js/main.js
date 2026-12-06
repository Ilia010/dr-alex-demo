/* ---------- тема: по умолчанию системная, выбор запоминается ---------- */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const btn = document.querySelector("[data-theme-toggle]");
  if (btn) btn.setAttribute("aria-pressed", String(theme === "dark"));
}

function initTheme() {
  const btn = document.querySelector("[data-theme-toggle]");
  if (!btn) return;
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) { /* приватный режим */ }
  const systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved === "dark" || saved === "light" ? saved : (systemDark ? "dark" : "light"));
  btn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", next); } catch (e) { /* ignore */ }
    applyTheme(next);
  });
}

initLang();
initTheme();

/* ---------- год в подвале ---------- */
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

/* ---------- запись через WhatsApp ---------- */
const WA_NUMBER = "972552946487";

const form = document.querySelector("[data-booking-form]");

if (form) {
  const status = form.querySelector("[data-form-status]");

  const say = (text, state) => {
    if (!status) return;
    status.textContent = text;
    if (state) status.dataset.state = state;
    else delete status.dataset.state;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const isHe = document.documentElement.lang === "he";
    const data = new FormData(form);
    const get = (key) => String(data.get(key) || "").trim();

    const name = get("name");
    const phone = get("phone");

    if (!name || !phone) {
      say(
        isHe ? "מלאו שם וטלפון — ואשמח לחזור אליכם." : "Укажите имя и телефон — и я свяжусь с вами.",
        "error"
      );
      (!name ? form.elements.name : form.elements.phone).focus();
      return;
    }

    const place = form.elements.place;
    const placeText = place && place.selectedIndex >= 0 ? place.options[place.selectedIndex].text : "";

    const lines = isHe
      ? [
          "בקשת תור — אתר אלכסנדר פריחודקו",
          `שם: ${name}`,
          `טלפון: ${phone}`,
          get("email") ? `דוא״ל: ${get("email")}` : "",
          placeText ? `מקום: ${placeText}` : "",
          get("when") ? `מועד מועדף: ${get("when")}` : "",
          get("message") ? `מה מטריד: ${get("message")}` : ""
        ]
      : [
          "Заявка на приём — сайт Александра Приходько",
          `Имя: ${name}`,
          `Телефон: ${phone}`,
          get("email") ? `Email: ${get("email")}` : "",
          placeText ? `Место приёма: ${placeText}` : "",
          get("when") ? `Удобное время: ${get("when")}` : "",
          get("message") ? `Комментарий: ${get("message")}` : ""
        ];

    const text = lines.filter(Boolean).join("\n");
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

    say(isHe ? "פותח וואטסאפ עם הבקשה…" : "Открываю WhatsApp с вашей заявкой…");
    window.open(url, "_blank", "noopener");
  });
}

/* ---------- галерея документов ---------- */
const lightbox = document.querySelector("[data-lightbox]");

if (lightbox) {
  const img = lightbox.querySelector("[data-lightbox-img]");
  const caption = lightbox.querySelector("[data-lightbox-caption]");
  const closeBtn = lightbox.querySelector(".lightbox__close");
  let lastFocus = null;

  const open = (src, text) => {
    lastFocus = document.activeElement;
    img.src = src;
    img.alt = text || "";
    if (caption) caption.textContent = text || "";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (closeBtn) closeBtn.focus();
  };

  const close = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    img.src = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  document.querySelectorAll("[data-doc]").forEach((card) => {
    card.addEventListener("click", () => {
      const thumb = card.querySelector("img");
      const title = card.querySelector("strong");
      open(card.dataset.doc, title ? title.textContent : thumb ? thumb.alt : "");
    });
  });

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });

  if (closeBtn) closeBtn.addEventListener("click", close);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("is-open")) close();
  });
}
