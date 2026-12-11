import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import {
  services,
  industries,
  tools,
  models,
  pillars, governance, sectorPlans,
  process as steps,
} from "./content.mjs";
import { leadership } from "./leadership.mjs";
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
function cards(items) {
  return '<div class="grid">' + items.map(item => {
    const photo = item.photo ? img(item.photo) : "";
    const title = link(item.path, esc(item.title));
    const benefit = item.benefit ? `<p class="benefit">${esc(item.benefit)}</p>` : "";
    const enquiry = item.benefit ? link("/contact/?service=" + item.slug, "Enquire about " + item.title.toLowerCase()) : "";
    return `<article class="tile">${photo}<div class="tile-body"><h3>${title}</h3><p>${esc(item.desc)}</p>${benefit}${enquiry}</div></article>`;
  }).join("") + "</div>";
}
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
const processBlock = '<ol class="steps">' + steps.map(([name, text], index) =>
  `<li><span class="stage">Stage ${index + 1}</span><h3>${name}</h3><p>${text}</p></li>`
).join("") + "</ol>";
const cta = section("Contact and RFQ",
  '<p>Share your operating brief, request a quotation or set up a conversation with our logistics team.</p><div class="actions">' +
  quote() + link("/contact/?intent=rfq", "Submit an RFQ", "btn secondary") +
  link("/contact/?intent=consultation", "Schedule a Consultation", "btn secondary") + "</div>", "dark", "contact");
const dash = '<div class="panel"><p class="tag">Illustrative demo data</p><h3>Control tower overview</h3><p>Explore a fictional warehouse and reporting period. All figures are examples.</p><div id="dashboard"></div></div>';
const digitalCopy = "Relixa Digital is our framework for bringing warehouse, transport and workforce information into the same operating review.";
const assessmentCopy = "Our logistics professionals can help you identify opportunities to improve warehouse productivity, optimise operating costs and strengthen operational controls.";
const assessmentAreas = ["Warehouse space utilisation", "Manpower productivity", "Operating cost analysis", "Warehouse layout and process assessment", "Inventory management", "Logistics outsourcing feasibility"];
const companyIntro = `<p>Relixa Logistics brings together experienced supply chain professionals with a fresh approach to contract logistics.</p>
  <p>We design and manage logistics solutions that combine people, processes, infrastructure and technology to improve operational efficiency and support business growth.</p>
  <p>Our approach is simple: understand the customer's business, design the right solution and take ownership of execution.</p>`;
await add("/", "Contract Logistics Company in India",
  "Explore contract logistics solutions in India, from warehouse outsourcing and transport planning to e-commerce fulfilment and warehouse manpower services.",
  `<section class="hero home-hero"><div class="hero-copy"><h1>Reliable by Design.<br>Intelligent by Nature.</h1>
  <h2>Technology-Enabled Contract Logistics Solutions</h2>
  <p>Integrated warehousing, transportation and supply chain solutions designed around your business, combining experienced professionals, operational discipline and intelligent technology.</p>
  <div class="actions">${link("#solutions", "Explore Our Solutions", "btn")}${link("/contact/?intent=consultation", "Talk to Our Experts", "btn secondary")}</div></div>${img("hero",true)}</section>` +
  section("Experience Meets Innovation", '<div>' + companyIntro + link("/about/", "About Relixa Logistics", "text-link") + '</div>', "editorial", "about") +
  section('Our Solutions<span class="section-subtitle">Contract Logistics Solutions in India</span>', cards(services), "pale", "solutions") +
  section("Why Relixa", lines(pillars), "pillars") +
  section("Industries We Serve", "<p>Explore the handling, inventory and service requirements we consider when designing a solution for your sector.</p>" + cards(industries), "pale", "industries") +
  section("The Relixa Approach", processBlock + link("/operational-excellence/", "Explore our operating framework", "text-link"), "", "approach") +
  section("Relixa Digital", "<p>" + digitalCopy + "</p>" + dash + '<div class="actions">' + link("/technology/", "Explore Relixa Digital", "btn secondary") + "</div>", "dark") +
  section("Smart Logistics Tools", cards(tools)) +
  section("Commercial Engagement Models", lines(models), "pale", "governance") +
  section("Built on Experience. Designed for the Future.", leadership(), "editorial") +
  section("Is Your Warehouse Operating Efficiently?", '<div><p>' + assessmentCopy + '</p>' + list(assessmentAreas) + link("/assessment/", "Request a Logistics Assessment", "btn") + '</div>', "assessment editorial", "assessment") + cta,
  ["dashboard.js"]);
await add("/about/", "About Relixa Logistics", "Meet a professionally managed, emerging contract logistics company. Explore our mission, operating principles and founding team’s professional expertise.",
  intro("About Relixa Logistics", "Experienced people. Engineered processes. Intelligent technology.") +
  section("Experience Meets Innovation", '<div class="about-details"><div>' + companyIntro + '<p>As an emerging 3PL logistics company in India, we work with your team to agree the scope, resources and service measures before taking responsibility for an operation.</p></div>' + `<div class="about-principles">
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
        </div></div>`) +
  section("Built on Experience. Designed for the Future.", leadership(), "pale") + cta);
await add("/operational-excellence/", "Operational Excellence", "Relixa’s proposed operating framework for warehouse governance, inventory accuracy, workforce productivity, service reviews and business continuity.",
  intro("Operational Excellence", "Before mobilisation, we agree how work will be performed, measured and reviewed at your site.") +
  section("How we plan to run your operation", lines(governance)) + section("From discovery to optimisation", processBlock, "pale") + cta);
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
        list(s.scope),
        "pale",
      ) +
      section("Operational methodology", "<p>" + s.method + "</p>" + link("/operational-excellence/", "Review the operating framework", "text-link")) +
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
          ["Inventory and handling", sectorPlans[i.slug][0]],
          ["Technology applications", sectorPlans[i.slug][1]],
          ["Service and productivity objectives", sectorPlans[i.slug][2]],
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
    digitalCopy,
  ) +
    section("Available to explore", dash, "dark") +
    section("Capabilities that depend on integration",
      "<p>We agree data access, interfaces and reporting responsibilities with each customer before implementation.</p>" + lines([
        ["Warehouse management systems", "Use agreed WMS transactions to review inventory by location, batch and status."],
        ["Transportation management systems", "Connect dispatch, carrier and delivery events to review late or incomplete handovers."],
        ["Workforce productivity", "Combine attendance and task records to review output per productive hour."],
        ["Customer reporting and exceptions", "Agree the SLA measures, KPI dashboards, escalation rules and review frequency."],
        ["ERP integration", "Map approved master data and transaction interfaces to the customer’s ERP."],
      ])) +
    section("Planned capabilities", lines([
      ["Digital compliance monitoring", "The roadmap includes tracking evidence, review dates and open compliance actions."],
      ["Predictive planning", "Forecasting demand and flagging emerging capacity gaps are areas for future development."],
    ]), "pale") +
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
await add(
  "/careers/",
  "Careers",
  "Contact Relixa Logistics about employment opportunities and find out how to apply.",
  intro(
    "Careers at Relixa",
    `To enquire about employment opportunities, please email ${link("mailto:info@relixa.in", "info@relixa.in")} with your latest CV attached. Tell us briefly about your expertise and the kind of role you are looking for.`,
  ),
);
for (const [path, title, desc, text] of [
  [
    "privacy",
    "Privacy Policy",
    "How the enquiry form handles business contact and project details.",
    "When you submit an enquiry, Relixa uses your contact details, project requirements, optional RFQ document and any attached calculator assumptions to assess the request and respond. Accepted RFQ documents are held privately for review. Hosting, database and email providers process the submission. The form records consent, campaign attribution and submission time. Contact Relixa via the published WhatsApp number for access, correction or deletion requests.",
  ],
  [
    "terms",
    "Terms and Conditions",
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
