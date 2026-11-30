const nav = document.querySelector("#menu"),
  toggle = document.querySelector("#toggle");
function closeMenu() {
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
}
toggle.onclick = () => {
  toggle.setAttribute("aria-expanded", String(nav.classList.toggle("open")));
};
const dropdowns = [...nav.querySelectorAll("details")];
for (const item of dropdowns)
  item.addEventListener("toggle", () => {
    if (item.open)
      dropdowns
        .filter((other) => other !== item)
        .forEach((other) => (other.open = false));
  });
document.addEventListener("click", (e) => {
  if (!nav.contains(e.target)) {
    dropdowns.forEach((d) => (d.open = false));
    if (e.target !== toggle) closeMenu();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const active = dropdowns.find((x) => x.open);
    if (active) {
      active.open = false;
      active.querySelector("summary").focus();
    } else if (nav.classList.contains("open")) {
      closeMenu();
      toggle.focus();
    }
  }
});
const id = document.body.dataset.analytics;
window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments);
}
if (id) {
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.append(script);
  gtag("js", new Date());
  gtag("config", id, {
    send_page_view: false,
    page_location: location.origin + location.pathname,
    page_referrer: "",
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  gtag("event", "page_view", {
    page_location: location.origin + location.pathname,
    page_referrer: "",
  });
}
export function track(name) {
  window.dataLayer.push({ event: name });
  if (id)
    gtag("event", name, {
      page_location: location.origin + location.pathname,
      page_referrer: "",
    });
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (!a) return;
  if (a.hostname === "wa.me") track("whatsapp_click");
  else if (a.classList.contains("quote")) track("quote_click");
  else if (a.pathname === "/contact/") track("contact_click");
});
if (
  location.pathname.startsWith("/solutions/") &&
  location.pathname.split("/").filter(Boolean).length === 2
)
  track("service_engagement");
const query = new URLSearchParams(location.search);
try {
  const attribution = {};
  for (const key of [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
  ])
    if (query.has(key)) attribution[key] = query.get(key).slice(0, 100);
  if (Object.keys(attribution).length)
    sessionStorage.setItem("campaign", JSON.stringify(attribution));
  if (document.referrer && !sessionStorage.getItem("referrer"))
    sessionStorage.setItem("referrer", new URL(document.referrer).origin);
  document.addEventListener("click", (e) => {
    if (e.target.closest("a")?.pathname === "/contact/")
      sessionStorage.setItem("leadSource", location.pathname);
  });
} catch {}
