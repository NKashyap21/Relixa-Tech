const root = document.querySelector("#dashboard");
root.innerHTML =
  '<div class="fields"><label>Reporting period<select id="period"><option value="7">Last 7 demo days</option><option value="30">Last 30 demo days</option></select></label><label>Fictional warehouse<select id="hub"><option value="0">Juniper Hub</option><option value="1">Cedar Hub</option><option value="2">Willow Hub</option></select></label></div><p>Fictional operating scenarios</p><div id="dashboard-data" aria-live="polite"></div>';
function draw() {
  const days = Number(root.querySelector("#period").value),
    hub = Number(root.querySelector("#hub").value),
    n = hub + (days === 30 ? 3 : 0);
  const bins = Array.from({ length: 6 }, (_, i) => ({
    plan: (100 + i * 5 + hub * 3) * days,
    actual: (96 + i * 4 + (i % 2 ? 8 : -2) + n * 2) * days,
    accuracy: (98.7 + ((i + n) % 6) / 10).toFixed(1),
    rate: 43 + ((i + n) % 7),
    dispatch: 95 + ((i + n) % 5),
  }));
  const total = bins.reduce((s, x) => s + x.actual, 0);
  const kpis = [
    ["Inventory accuracy", bins[5].accuracy + "%"],
    ["On-time dispatch", bins[5].dispatch + "%"],
    ["Order fulfilment", (96 + n / 3).toFixed(1) + "%"],
    ["Manpower deployment", 24 + n],
    ["Productivity index", 100 + n],
    ["SLA compliance", (97 + n / 4).toFixed(1) + "%"],
    ["Operational throughput", total.toLocaleString("en-IN")],
    ["Exception alerts", 2 + n],
  ];
  const chart = (title, key, secondary, unit) =>
    `<figure><h3>${title}</h3><div class="bars" aria-hidden="true">${bins.map((x) => `<div><i style="height:${(x[key] / Math.max(...bins.flatMap((b) => [b[key], secondary ? b[secondary] : 0]))) * 100}%"></i>${secondary ? `<i style="height:${(x[secondary] / Math.max(...bins.flatMap((b) => [b[key], b[secondary]]))) * 100}%"></i>` : ""}</div>`).join("")}</div><figcaption>${bins.map((x) => x[key] + (secondary ? " / " + x[secondary] : "")).join(" · ")} ${unit}</figcaption></figure>`;
  const compact = location.pathname === "/";
  root.querySelector("#dashboard-data").innerHTML =
    '<div class="metrics">' +
    kpis
      .map(([k, v]) => `<div class="metric">${k}<strong>${v}</strong></div>`)
      .join("") +
    '</div>' + (compact ? '<details><summary>View trends and exception details</summary>' : '') + '<h3 class="chart-title">Six intervals across the selected period</h3><div class="split">' +
    chart("Throughput · planned / actual", "plan", "actual", "units") +
    chart("Inventory accuracy trend", "accuracy", null, "%") +
    chart("Manpower productivity", "rate", null, "units per hour") +
    chart("On-time dispatch", "dispatch", null, "%") +
    '</div><h3 class="chart-title">Exception management</h3><p>' +
    (n + 1) +
    " dispatch cut-off reviews assigned to the transport planner. One stock variance awaits a supervisor recount.</p>" + (compact ? "</details>" : "");
}
root.addEventListener("change", draw);
draw();
