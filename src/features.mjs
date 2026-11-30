import { fields } from "../public/calculations.js";
import { services, tools } from "./content.mjs";
import { esc, link } from "./layout.mjs";
const options = (values) =>
  values.map((x) => "<option>" + esc(x) + "</option>").join("");
function field(f) {
  if (f.type === "select")
    return `<label>${f.label}<select name="${f.key}">${options(f.values)}</select></label>`;
  if (f.type === "checkbox")
    return `<label class="check"><input type="checkbox" checked name="${f.key}">${f.label}</label>`;
  return `<label>${f.label}<input required type="${f.type}" name="${f.key}" value="${f.value}" ${f.type === "number" ? `min="${f.min}" max="${f.max}" step="${f.step}"` : 'maxlength="120"'} title="${f.label}"></label>`;
}
const hints = [
  "Enter the total employees across all shifts once. The shift count is for reference.",
  "Throughput is distributed equally across shifts. Expected capacity allows for absenteeism.",
  "Enter all dimensions in metres and area in square metres. Confirm fire safety, aisle widths, storage regulations and product characteristics with a qualified professional.",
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
    const body = `<div class="split"><form id="calc" class="box" data-kind="${t.slug}"><h2>Planning assumptions</h2><p>Defaults are illustrative. Adjust them to your operation.</p><div class="fields">${fields[t.slug].map(field).join("")}</div><p class="fine">${hints[i]}</p><button type="reset">Reset assumptions</button></form><section class="panel"><h2>Indicative results</h2><p>Planning estimates only. Commercial quotations require a scope review.</p><div id="results" aria-live="polite"></div><div class="actions">${link("/contact/?service=" + t.service + "&tool=" + t.slug, t.cta, "btn quote transfer")}</div></section></div>`;
    await add(
      t.path,
      t.title,
      t.desc,
      intro(t.title, t.desc) + '<div class="section wrap">' + body + "</div>",
      ["calculator.js"],
      ["Smart Tools", "/smart-tools/"],
    );
  }
  const controls = leadFields
    .map(
      ([key, label, type, autocomplete, max], i) =>
        `<label>${label}${i >= 5 ? " (optional)" : ""}<input name="${key}" type="${type}" autocomplete="${autocomplete}" ${i < 5 ? "required" : ""} ${max ? 'maxlength="' + max + '"' : ""} ${type === "number" ? 'min="0" max="1000000000" step="' + (key === "manpower" ? "1" : "any") + '"' : ""} ${key === "mobile" ? 'minlength="7"' : ""}></label>`,
    )
    .join("");
  const form = `<form class="box" id="enquiry"><h2>Project enquiry</h2><p id="availability" role="status"></p><div class="fields">${controls}<label>Service required<select name="service" required><option value="">Choose a service</option>${services.map((s) => '<option value="' + s.slug + '">' + s.title + "</option>").join("")}<option value="solution-design">Solution design</option><option value="technology">Supply chain technology</option></select></label><label class="wide">Project requirements<textarea name="requirements" rows="5" required minlength="10" maxlength="5000"></textarea></label><div class="wide"><label>RFQ or scope of work (optional)<input type="file" disabled accept=".pdf,.docx,.xlsx,.csv" aria-describedby="upload-note"></label><p class="fine" id="upload-note">Private document uploads are awaiting secure storage setup. Request a secure handover in your project requirements.</p></div><label class="hidden-field" aria-hidden="true">Leave blank<input name="website" tabindex="-1" autocomplete="off"></label><div id="context" class="wide"></div><label class="check wide"><input type="checkbox" required name="consent">I agree to the use of my details to respond to this enquiry.</label></div>${link("/privacy/", "Privacy Policy")}<div class="actions"><button class="primary">Submit enquiry</button></div><p id="feedback" role="status" tabindex="-1"></p></form>`;
  const planner = `<form class="box" id="brief"><h2>Download a project brief</h2><label for="service">Project focus</label><select id="service">${options([...services.map((s) => s.title), "Supply chain technology", "Solution design"])}</select><label for="notes">What needs to move?</label><textarea id="notes" required rows="3"></textarea><button>Download project brief</button><output id="status" aria-live="polite"></output></form>`;
  await add(
    "/contact/",
    "Contact Relixa Logistics",
    "Request a logistics proposal, discuss an RFQ or arrange a consultation with Relixa Logistics.",
    intro(
      "Contact Relixa Logistics",
      "Tell us what needs to move, where it moves and the volumes you expect.",
    ) +
      '<div class="section wrap split">' +
      form +
      "<aside><h2>Speak with Relixa</h2><p>" +
      wa +
      "</p>" +
      planner +
      "</aside></div>",
    ["contact.js", "scene.js"],
  );
}
