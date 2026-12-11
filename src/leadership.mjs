import { esc } from "./layout.mjs";

export function leadershipProfile({ name, designation, biography, photo } = {}) {
  if (![name, designation, biography].every(value => typeof value === "string" && value.trim())) return "";
  const portrait = typeof photo === "string" && /^\/photos\/[\w.-]+$/.test(photo)
    ? `<img src="${esc(photo)}" alt="${esc(name)}" loading="lazy" width="320" height="400">` : "";
  return `<article class="profile">${portrait}<h3>${esc(name)}</h3><p>${esc(designation)}</p><p>${esc(biography)}</p></article>`;
}

export function leadership(profiles = []) {
  return `<div class="expertise"><p>The founding team brings practical experience in contract logistics, warehouse operations and supply chain management. Its work spans solution engineering, commercial modelling and workforce management, alongside operational excellence, technology implementation and business transformation.</p>${profiles.map(leadershipProfile).join("")}</div>`;
}
