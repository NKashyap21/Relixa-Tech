import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import {
  services,
  industries,
  tools,
  models,
  process as steps,
} from "./content.mjs";
import { photos } from "./photos.mjs";
import {
  esc,
  link,
  quote,
  section,
  list,
  page,
  origin,
  indexable,
  wa,
} from "./layout.mjs";
const out = "build",
  routes = [];
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp("public", out, { recursive: true });
await cp("dist/photos", out + "/photos", { recursive: true });
await cp("dist/relixa-logo.jpg", out + "/relixa-logo.jpg");
async function add(path, title, desc, body, scripts = [], parent) {
  routes.push(path);
  await mkdir(out + path, { recursive: true });
  await writeFile(
    out + path + "index.html",
    page(path, title, desc, body, scripts, parent),
  );
}
function img(key, hero = false) {
  const p = photos[key];
  return `<picture><source media="(max-width: 760px)" srcset="${p.small}"><img src="${p.src}" srcset="${p.small} 640w, ${p.src} 1440w" sizes="${hero ? "100vw" : "(max-width:520px) 91vw, (max-width:760px) 45vw, 30vw"}" width="1440" height="810" alt="${p.alt}" ${hero ? 'fetchpriority="high"' : 'loading="lazy"'}></picture>`;
}
const cards = (items) =>
  '<div class="grid">' +
  items
    .map((x) =>
      link(
        x.path,
        (x.photo ? img(x.photo) : "") +
          "<h3>" +
          x.title +
          "</h3><p>" +
          x.desc +
          "</p>",
        "tile",
      ),
    )
    .join("") +
  "</div>";
const lines = (items) =>
  '<div class="grid">' +
  items
    .map(
      ([title, desc]) =>
        '<article class="lineitem"><h3>' +
        title +
        "</h3><p>" +
        desc +
        "</p></article>",
    )
    .join("") +
  "</div>";
const hero = (key, title, desc, eyebrow, actions, sub = "") =>
  `<section class="hero">${img(key, true)}<div class="wrap"><p class="overline">${eyebrow}</p><h1>${title}</h1>${sub ? '<p class="subhead">' + sub + "</p>" : ""}<p>${desc}</p><div class="actions">${actions}</div></div></section>`;
const intro = (title, desc, compact = false) =>
  `<section class="lede${compact ? " lede-compact" : ""}"><div class="wrap"><h1>${title}</h1><p>${desc}</p></div></section>`;
const pitch =
  "Connecting physical infrastructure, operational expertise and intelligent technology to build smarter, more efficient and scalable supply chains.";
const processBlock =
  '<ol class="steps">' +
  steps.map((x) => "<li>" + x + "</li>").join("") +
  "</ol>";
const cta = section(
  "Let's Build Your Next Logistics Solution.",
  '<div class="actions">' +
    quote("Request a Customised Proposal") +
    link("/contact/?intent=rfq", "Upload Your RFQ", "btn secondary") +
    link(
      "/contact/?intent=consultation",
      "Schedule a Consultation",
      "btn secondary",
    ) +
    "</div>",
  "dark",
  "contact",
);
const tech = [
  [
    "Relixa WMS",
    "Warehouse inventory, location control and transaction history.",
  ],
  [
    "Relixa TMS",
    "Dispatch planning, carrier coordination and shipment exceptions.",
  ],
  ["Relixa Workforce", "Shift attendance, deployment and productive hours."],
  [
    "Relixa Control Tower",
    "A shared view of throughput, dispatch and operational exceptions.",
  ],
  [
    "Relixa Analytics",
    "Business intelligence for cost, service and productivity reviews.",
  ],
  [
    "Relixa Connect",
    "Customer visibility through agreed ERP and API data exchanges.",
  ],
  [
    "Relixa AI",
    "A future roadmap for demand forecasting and predictive analytics.",
  ],
];
const dash =
  '<div class="panel"><p class="tag">Illustrative Demo Data</p><h3>Control tower overview</h3><div id="dashboard"></div></div>';
await add(
  "/",
  "Contract Logistics Company in India",
  "Explore contract warehousing, transportation, e-commerce fulfilment and workforce solutions with Relixa Logistics in India.",
  hero(
    "hero",
    "Contract Logistics Solutions in India",
    "Technology-enabled contract logistics solutions designed to improve operational efficiency, supply chain visibility and business scalability.",
    "Relixa Logistics · Contract logistics in India",
    quote() + link("#solutions", "Explore Our Solutions", "btn secondary"),
    "Reliable by Design. Intelligent by Nature.",
  ) +
    section(
      "About Us",
      `<div class="about-details">
        <div class="about-copy">
          <p>RELIXA Logistics was established with a clear objective of providing reliable, efficient and cost-effective supply chain solutions to businesses across industries.</p>
          <p>Led by professionals with extensive experience in contract logistics and supply chain management, we understand the challenges businesses face in managing inventory, distribution, manpower, operational costs and customer expectations.</p>
      <p>Our services include contract warehousing, transportation, order fulfilment, workforce management and value-added services. We work closely with our customers to understand their business requirements and develop practical solutions that support their operational and growth objectives.</p>
      <p>At RELIXA, we believe that successful logistics operations are built on the right combination of people, processes and technology. Our focus is on disciplined execution, operational transparency, service quality and continuous improvement.</p>
      <p>We recognise that every customer has unique requirements. Our approach is to remain flexible, responsive and accountable while delivering solutions that adapt to changing business needs.</p>
      <p>Our aim is not just to be a logistics service provider, but to become a trusted extension of our customers’ businesses.</p>
        </div>
        <div class="about-principles">
          <h3>Our Vision</h3><p>To be a trusted logistics partner, recognised for reliability, operational excellence and customer commitment.</p>
          <h3>Our Mission</h3><p>To simplify supply chain operations through practical solutions, effective use of technology and consistent service delivery, enabling our customers to focus on their core business.</p>
          <h3>Our Core Values</h3>
          <ul>
            <li><strong>Customer First:</strong> Understand customer requirements and deliver on commitments.</li>
            <li><strong>Integrity:</strong> Conduct business with honesty, transparency and accountability.</li>
            <li><strong>Ownership:</strong> Take responsibility for our actions and operational performance.</li>
            <li><strong>Excellence:</strong> Continuously improve the way we work and deliver services.</li>
            <li><strong>Innovation:</strong> Adopt technology and better practices to improve business outcomes.</li>
          </ul>
        </div>
      </div>
      <div class="about-signature"><strong>RELIXA Logistics</strong><p>Reliable by Design. Intelligent by Nature.</p></div>`,
      "about-summary",
      "about",
    ) +
    section(
      "From the warehouse floor to the control room.",
      "<p>" +
        pitch +
        "</p>" +
        lines([
          [
            "Physical infrastructure",
            "Match the layout, storage and handling equipment to your product mix.",
          ],
          [
            "Operational excellence",
            "Agree receiving checks, shift responsibilities and dispatch cut-offs.",
          ],
          [
            "Intelligent technology",
            "Use transaction data to detect exceptions and prioritise action.",
          ],
        ]),
    ) +
    section("Our solutions", cards(services), "pale", "solutions") +
    section(
      "Relixa Digital",
      dash +
        '<div class="actions">' +
        link("/technology/", "Explore Relixa Digital", "btn") +
        "</div>",
      "dark",
    ) +
    section("Industries", cards(industries), "", "industries") +
    section("Smart logistics tools", cards(tools), "pale") +
    section(
      "Why Relixa?",
      lines([
        [
          "Reliability",
          "Define handovers and escalation owners at each stage.",
        ],
        [
          "Technology",
          "Choose reporting around the decisions your team makes.",
        ],
        ["Productivity", "Compare units handled with productive hours."],
        [
          "Compliance",
          "Document site requirements and controls before mobilisation.",
        ],
        [
          "Scalability",
          "Model additional shifts and capacity for peak demand.",
        ],
        [
          "Transparency",
          "Agree cost drivers and review them against actual activity.",
        ],
      ]),
    ) +
    section("Starting an operation", processBlock, "pale", "approach") +
    section(
      "Commercial models",
      "<p>Choose a model around expected volumes, staffing and service levels. Rates follow a review of your requirements.</p>" +
        list(models),
      "",
      "governance",
    ) +
    cta,
  ["dashboard.js"],
);
for (const [name, items, desc] of [
  [
    "Solutions",
    services,
    "Explore contract warehousing, transportation, fulfilment, workforce management and other logistics services in India.",
  ],
  [
    "Industries",
    industries,
    "Explore logistics and warehousing solutions for FMCG, e-commerce, automotive and other industries in India.",
  ],
  [
    "Smart Tools",
    tools,
    "Estimate monthly warehouse costs, floor space and staffing per shift with three free logistics planning calculators.",
  ],
]) {
  await add(
    "/" + name.toLowerCase().replace(" ", "-") + "/",
    name,
    desc,
    intro(name, desc, items === tools) + section("Explore " + name.toLowerCase(), cards(items)),
  );
}
for (const s of services) {
  const faq = `<div class="faq"><details><summary>What information is needed for a proposal?</summary><p>Share your location, volume profile and current constraints for ${s.title.toLowerCase()}. We will agree the scope and performance measures with your team.</p></details><details><summary>How can this service be priced?</summary><p>${s.commercial}</p></details></div>`;
  await add(
    s.path,
    s.title,
    `${s.desc} Explore ${s.title.toLowerCase()} in India, including ${s.scope[0].toLowerCase()}.`,
    hero(
      s.photo,
      s.title,
      s.desc,
      "Solutions",
      quote("Request a Proposal", s.slug),
    ) +
      section("The operating challenge", "<p>" + s.challenge + "</p>") +
      section(
        "Proposed solution and scope",
        "<p>" + s.method + "</p>" + list(s.scope),
        "pale",
      ) +
      section("Operational methodology", processBlock) +
      section(
        "Technology and customer outcomes",
        lines([
          ["Technology integration", s.tech],
          ["Customer benefits", s.benefit],
          ["Commercial engagement", s.commercial],
        ]),
        "pale",
      ) +
      section(
        "Frequently asked questions",
        faq + quote("Request a Proposal", s.slug),
      ),
    [],
    ["Solutions", "/solutions/"],
  );
}
for (const i of industries) {
  const s = services.find((s) => s.slug === i.service);
  await add(
    i.path,
    i.title,
    `${i.desc} Explore logistics for ${i.title.toLowerCase()} in India with a focus on ${i.focus.charAt(0).toLowerCase() + i.focus.slice(1)}.`,
    hero(
      i.photo,
      i.title,
      i.desc,
      "Industries",
      quote("Discuss your requirements", s.slug),
    ) +
      section(
        "Operational priorities",
        "<p>" +
          i.focus +
          " guide the initial assessment. Share volumes, product characteristics and handover windows so we can design a workable scope.</p>",
      ) +
      section("Proposed service", cards([s]) + list(s.scope), "pale") +
      section(
        "Engagement and performance",
        lines([
          ["Methodology", s.method],
          ["Digital visibility", s.tech],
          ["Commercial model", s.commercial],
        ]) + quote("Request a Proposal", s.slug),
      ),
    [],
    ["Industries", "/industries/"],
  );
}
await add(
  "/technology/",
  "Relixa Digital",
  "Explore a fictional digital logistics control tower and proposed warehouse, transport and workforce technology concepts.",
  intro(
    "Relixa Digital",
    "Explore how inventory, dispatch and workforce data could support daily decisions.",
  ) +
    section("Integrated control tower", dash, "dark") +
    section(
      "Technology roadmap",
      "<p>These proposed solution concepts illustrate future capabilities. Integration scope would be agreed during discovery.</p>" +
        lines(tech),
    ) +
    cta,
  ["dashboard.js"],
);
await add(
  "/insights/",
  "Logistics Planning Insights",
  "Practical planning notes for logistics buyers evaluating space, workforce and cost.",
  intro(
    "Logistics planning insights",
    "Practical starting points for your next procurement review.",
  ) +
    section(
      "Prepare your operating brief",
      lines([
        [
          "Build a volume profile",
          "Separate average and peak days. Count inbound receipts, outbound order lines and returns separately before sizing the team.",
        ],
        [
          "Compare commercial models",
          "Ask which costs vary with throughput and which remain fixed. Compare scenarios using the same service levels and volume assumptions.",
        ],
        [
          "Translate inventory into space",
          "Convert units to pallets, allow for stacking limits and add operational space for receiving and dispatch.",
        ],
      ]),
    ) +
    section("Apply these assumptions", cards(tools), "pale"),
);
for (const [path, title, desc, text] of [
  [
    "privacy",
    "Privacy Policy",
    "How the enquiry form handles business contact and project details.",
    "When you submit an enquiry, Relixa uses your contact details, project requirements and any attached calculator assumptions to assess the request and respond. Hosting, database and email providers process the submission. The form records consent, campaign attribution and submission time. Contact Relixa via the published WhatsApp number for access, correction or deletion requests.",
  ],
  [
    "terms",
    "Terms of Use",
    "Terms for using planning tools and illustrative logistics content.",
    "Calculator outputs are planning estimates. Commercial terms, site suitability, approvals and operating responsibilities require a separate written agreement. The dashboard uses fictional data. Site layouts require professional review of aisle widths, fire safety, product constraints and local requirements.",
  ],
]) {
  await add(
    "/" + path + "/",
    title,
    desc,
    intro(title, desc) +
      section("Website use", "<p>" + text + "</p><p>" + wa + "</p>"),
  );
}
const features = await import("./features.mjs");
await features.render({ add, intro, section, quote, wa });
await writeFile(
  out + "/robots.txt",
  "User-agent: *\n" +
    (indexable
      ? "Allow: /\nSitemap: " + origin + "/sitemap.xml"
      : "Disallow: /") +
    "\n",
);
await writeFile(
  out + "/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    routes
      .map((p) => "<url><loc>" + esc(origin + p) + "</loc></url>")
      .join("") +
    "</urlset>",
);
console.log("Built", routes.length, "static pages");
