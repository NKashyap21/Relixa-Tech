import { fields } from "../public/calculations.js";
import { services, tools } from "./content.mjs";
import { esc, link, contactLinks } from "./layout.mjs";
const options = (values) =>
  values.map((x) => "<option>" + esc(x) + "</option>").join("");
function field(f) {
  if (f.type === "select")
    return `<label>${f.label}<select name="${f.key}">${options(f.values)}</select></label>`;
  if (f.type === "checkbox")
    return `<label class="check"><input type="checkbox" checked name="${f.key}">${f.label}</label>`;
  return `<label>${f.label}<input required type="${f.type}" name="${f.key}" value="${f.value}" ${f.type === "number" ? `min="${f.min}" max="${f.max}" step="${f.step}"` : 'maxlength="120"'} title="${f.label}"></label>`;
}
const methodology = [
  "Add payroll, optional rent, equipment, utilities and other monthly costs. Apply the selected markup to this subtotal. Multiply by twelve for the annual estimate.",
  "Divide daily volume by hourly output, productive hours and expected attendance. Round up total manpower-shifts, then divide by the number of shifts for average staffing.",
  "Round inventory up to whole pallets, then round up again to whole ground positions after stacking. Divide the pallet footprint by floor utilisation and add operational space.",
];
const hints = [
  "Enter the total employees across all shifts once. Location and shift count are for reference. Rent affects the estimate when rental cost is included.",
  "Throughput is distributed equally across shifts. Expected capacity allows for absenteeism.",
  "Storage type describes your setup. Change the stacking levels to see how they affect floor space. Enter pallet dimensions in feet and operational area in square feet. Confirm fire safety, aisle widths, storage regulations and product characteristics with a qualified professional.",
];
const leadFields = [
  ["name", "Full name", "text", "name", 100],
  ["company", "Company name", "text", "organization", 160],
  ["email", "Business email", "email", "email", 254],
  ["mobile", "Mobile number", "tel", "tel", 22],
  ["location", "Project location", "text", "off", 120],
  ["designation", "Designation", "text", "organization-title", 100],
  ["area", "Warehouse area (ft²)", "number", "off"],
  ["manpower", "Estimated manpower", "number", "off"],
  ["start", "Expected commencement date", "date", "off"],
];
export async function render({ add, intro, section, wa }) {
  for (const [i, t] of tools.entries()) {
    const body = `<div class="split"><form id="calc" class="box" data-kind="${t.slug}"><h2>Planning assumptions</h2><p>Start with the example values. As you edit them, your <a href="#estimate">estimate</a> updates automatically.</p><div class="fields">${fields[t.slug].map(field).join("")}</div><details class="method"><summary>How this estimate is calculated</summary><p>${methodology[i]}</p></details><p class="fine">${hints[i]}</p><button type="reset">Reset assumptions</button></form><section class="panel"><h2 id="estimate" tabindex="-1">Your estimate</h2><p>Planning estimates only. Commercial quotations require a scope review.</p><div id="results" aria-live="polite"></div><button type="button" id="download-estimate">Download estimate</button><div class="actions">${link("/contact/?service=" + t.service + "&tool=" + t.slug, t.cta, "btn quote transfer")}</div></section></div>`;
    await add(
      t.path,
      t.title,
      t.desc,
      intro(t.title, t.desc, true) + '<div class="section wrap">' + body + "</div>",
      ["calculator.js"],
      ["Smart Tools", "/smart-tools/"],
    );
  }
  const controls = (fields) => fields
    .map(
      ([key, label, type, autocomplete, max], i) =>
        `<label>${label}${i >= 5 ? " (optional)" : ""}<input name="${key}" type="${type}" autocomplete="${autocomplete}" ${i < 5 ? "required" : ""} ${max ? 'maxlength="' + max + '"' : ""} ${type === "number" ? 'min="0" max="1000000000" step="' + (key === "manpower" ? "1" : "any") + '"' : ""} ${key === "mobile" ? 'minlength="7"' : ""}></label>`,
    )
    .join("");
  const form = (assessment = false) => `<form class="box" method="post" action="/api/enquiry" id="enquiry"><h2>${assessment ? "Request a Logistics Assessment" : "Project enquiry"}</h2><noscript><p>Please contact our team at <a href="mailto:info@relixa.in">info@relixa.in</a> to send your enquiry.</p></noscript><p id="availability" role="status"></p><div class="fields">${controls(assessment ? leadFields.slice(0, 6) : leadFields)}${assessment ? `<input type="hidden" name="service" value="assessment"><label class="wide">Nature of requirement<select required name="assessmentArea"><option value="">Choose an assessment area</option>${options(["Warehouse space utilisation", "Manpower productivity", "Operating cost analysis", "Warehouse layout and process assessment", "Inventory management", "Logistics outsourcing feasibility", "Multiple areas"])}</select></label><label class="wide">Additional information (optional)<textarea name="requirements" rows="4" maxlength="5000"></textarea></label>` : `<label>Service required<select name="service" required><option value="">Choose a service</option>${services.map((s) => '<option value="' + s.slug + '">' + s.title + "</option>").join("")}<option value="solution-design">Solution design</option><option value="technology">Supply chain technology</option></select></label><label class="wide">Project requirements<textarea name="requirements" rows="5" required minlength="10" maxlength="5000"></textarea></label><div class="wide"><label>RFQ or scope of work (optional)<input id="rfq-file" type="file" disabled accept=".pdf,application/pdf" aria-describedby="upload-note"></label><p class="fine" id="upload-note">For RFQ handover, ${link("mailto:info@relixa.in?subject=RFQ%20handover", "contact our business team by email")}.</p></div>` }<label class="hidden-field" aria-hidden="true">Leave blank<input name="website" tabindex="-1" autocomplete="off"></label><div id="context" class="wide"></div><label class="check wide"><input type="checkbox" required name="consent">I agree to the use of my details to respond to this enquiry.</label></div>${link("/privacy/", "Privacy Policy")}<div class="actions"><button class="primary">Submit enquiry</button></div><p id="feedback" role="status" tabindex="-1"></p></form>`;
  await add(
    "/contact/",
    "Contact Relixa Logistics",
    "Request a logistics proposal, discuss an RFQ or arrange a consultation with Relixa Logistics.",
    intro(
      "Contact Relixa Logistics",
      "Tell us what needs to move, where it moves and the volumes you expect.",
    ) +
      '<div class="section wrap split">' +
      form() +
      "<aside><h2>Speak with Relixa</h2>" + contactLinks + "</aside></div>",
    ["contact.js"],
  );
  await add("/assessment/", "Free Logistics Assessment",
    "Request a review of warehouse productivity, space, costs or outsourcing feasibility with Relixa’s logistics professionals.",
    intro("Free Logistics Assessment", "Tell us what you would like to review. Our team will discuss the scope and information needed for an initial assessment.") +
    '<div class="section wrap split">' + form(true) + '<aside><h2>Discuss your warehouse</h2><p>Have a layout, volume profile or cost breakdown available for the discussion. Any site visit is agreed separately.</p>' + contactLinks + '</aside></div>', ["contact.js"]);

}
