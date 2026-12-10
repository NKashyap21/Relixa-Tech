import { photos } from "./photos.mjs";
import { services, industries, tools } from "./content.mjs";
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export const link = (path, label, cls = "") =>
  `<a class="${cls}" href="${esc(path)}">${label}</a>`;
export const quote = (label = "Request a Quote", service = "") =>
  link(
    "/contact/" + (service ? "?service=" + encodeURIComponent(service) : ""),
    label,
    "btn quote",
  );
export const section = (title, body, cls = "", id = "") =>
  `<section class="section ${cls}" ${id ? 'id="' + id + '"' : ""}><div class="wrap"><h2>${title}</h2>${body}</div></section>`;
export const list = (items) =>
  "<ul>" + items.map((x) => "<li>" + x + "</li>").join("") + "</ul>";
export const menu = [
  ["Home", "/"],
  ["Solutions", "/solutions/", services],
  ["Industries", "/industries/", industries],
  ["Technology", "/technology/"],
  ["Smart Tools", "/smart-tools/", tools],
  ["Insights", "/insights/"],
  ["Contact Us", "/contact/"],
];
const logo =
  '<img class="logo" src="/relixa-logo.jpg" width="372" height="296" alt="Relixa Logistics">';
export const wa = link(
  "https://wa.me/919063759752",
  "WhatsApp · +91 90637 59752",
);
const header = `<a class="skip" href="#main">Skip to content</a><header><div class="navwrap">${link("/", logo)}<button id="toggle" aria-controls="menu" aria-expanded="false">Menu</button><nav id="menu" aria-label="Main navigation">${menu.map(([name, path, children]) => (children ? `<details><summary>${name}</summary><div>${link(path, "All " + name.toLowerCase())}${children.map((x) => link(x.path, x.title)).join("")}</div></details>` : link(path, name))).join("")}</nav>${quote()}</div></header>`;
const footer = `<footer><div class="wrap foot"><div>${link("/", logo)}<p>Technology-enabled contract logistics for businesses in India.</p>${wa}</div><div><h2>Explore</h2>${menu.map(([n, p]) => link(p, n)).join("")}${link("/#about", "About us")}</div><div><h2>Solutions</h2>${services.map((x) => link(x.path, x.title)).join("")}</div></div><div class="wrap legal">© ${new Date().getFullYear()} Relixa Logistics ${link("/privacy/", "Privacy Policy")} ${link("/terms/", "Terms of Use")} ${link("/photos/credits.txt", "Photography credits")}</div></footer>`;
export const origin = new URL(
  process.env.SITE_URL || "https://www.relixa.in",
).origin;
export const indexable =
  process.env.ENABLE_INDEXING !== "false" &&
  process.env.VERCEL_ENV === "production" &&
  origin !== "https://relixa-lac.vercel.app" &&
  origin.startsWith("https://");
export function page(path, title, description, body, scripts = [], parent) {
  const sectionTitles = {
    "/solutions/": "Contract Logistics Services in India",
    "/industries/": "Industries We Serve in India",
    "/smart-tools/": "Warehouse Cost, Space and Staffing Calculators",
    "/technology/": "Warehouse and Transport Technology | Relixa Digital",
    "/contact/": "Request a Logistics Quote",
  };
  const subject = parent?.[0] === "Industries" ? title + " Logistics in India" : title;
  const name = (sectionTitles[path] || subject) + " | Relixa Logistics";
  const url = origin + path;
  const item = [...services, ...industries].find((entry) => entry.path === path);
  const image = photos[item?.photo || "hero"];
  const crumbs = [["Home", "/"], ...(parent ? [parent] : []), [title, path]];
  const schema = [
    {
      "@type": "Organization",
      "@id": origin + "/#organization",
      name: "Relixa Logistics",
      url: origin,
      logo: origin + "/relixa-logo.jpg",
      email: "info@relixa.in",
      telephone: "+91-90637-59752",
      areaServed: { "@type": "Country", name: "India" },
    },
  ];
  if (path === "/") schema.push({
    "@type": "WebSite",
    "@id": origin + "/#website",
    url: origin + "/",
    name: "Relixa Logistics",
    publisher: { "@id": origin + "/#organization" },
    inLanguage: "en-IN",
  });
  if (path !== "/")
    schema.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map(([name, p], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: origin + p,
      })),
    });
  if (parent?.[0] === "Solutions")
    schema.push({
      "@type": "Service",
      name: title,
      description,
      areaServed: { "@type": "Country", name: "India" },
      url,
      provider: { "@id": origin + "/#organization" },
    });
  const ga = process.env.ANALYTICS_ID || "";
  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#041d43"><meta name="robots" content="${indexable ? "index,follow" : "noindex,nofollow"}"><title>${esc(name)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(url)}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(name)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:site_name" content="Relixa Logistics"><meta property="og:locale" content="en_IN"><meta property="og:image" content="${esc(origin + image.src)}"><meta property="og:image:alt" content="${esc(image.alt)}"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/relixa-logo.jpg"><link rel="stylesheet" href="/site.css"><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": schema }).replaceAll("<", "\\u003c")}</script></head><body data-analytics="${/^G-[A-Z0-9]+$/.test(ga) ? ga : ""}">${header}<main id="main">${
    path === "/"
      ? ""
      : `<nav class="wrap crumbs" aria-label="Breadcrumb">${crumbs
          .slice(0, -1)
          .map(([n, p]) => link(p, n) + " / ")
          .join("")}${title}</nav>`
  }${body}</main>${footer}<script type="module" src="/site.js"></script>${scripts.map((x) => `<script type="module" src="/${x}"></script>`).join("")}</body></html>`;
}
