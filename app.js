import { load } from "./src/lib/load.js";
import { validate } from "./src/lib/validate.js";
import { normalise } from "./src/lib/normalise.js";
import { detect } from "./src/lib/detect.js";
import { chartRows, headline, timeline } from "./src/lib/story.js";
import { drawChart, compact } from "./src/lib/charts.js";
import { money, clip, date, fyLabel } from "./src/lib/format.js";

const $ = (selector) => document.querySelector(selector);

// Builds an element. Uses textContent only, so file text can never run as code.
function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.filter((c) => c !== null && c !== undefined && c !== ""));
  return node;
}

function show(text) {
  const result = load(text);
  $("#story").hidden = true;
  $("#download").hidden = true;
  if (!result.ok) return fail(result.error);

  const { valid, rejected } = validate(result.filings);
  if (!valid.length) return fail("None of the filings in this file could be read.", rejected);

  const { records, accounts, issues } = detect(normalise(valid));
  $("#message").hidden = true;
  $("#story").hidden = false;
  $("#download").hidden = false;
  $("#company").textContent = clip(result.company, 120);
  $("#headline").textContent = headline(accounts);
  renderFigures(accounts);
  renderCharts(chartRows(accounts));
  renderFacts(records);
  renderTimeline(timeline(records, accounts));
  renderIssues(issues, rejected);
}

function fail(error, rejected = []) {
  $("#download").hidden = true;
  $("#company").textContent = "Company story";
  $("#message").hidden = false;
  $("#message").textContent = `${error} Try another file, or load the sample.`;
  if (rejected.length) $("#message").append(rejectedList(rejected));
}

function renderFigures(accounts) {
  const last = accounts.at(-1);
  if (!last) return $("#figures").replaceChildren();
  const box = (label, value, hint, bad) =>
    el("div", bad ? "figure loss" : "figure", el("span", "", label), el("strong", "", value), el("small", "", hint));
  const best = accounts.reduce((a, b) => (b.revenue > a.revenue ? b : a));
  const profitable = accounts.filter((a) => a.profit >= 0).length;
  const margin = last.revenue > 0 ? (last.profit / last.revenue) * 100 : null;
  const year = fyLabel(last.year);
  $("#figures").replaceChildren(
    box("Latest revenue", money(last.revenue), year),
    box(last.profit < 0 ? "Latest loss" : "Latest profit", money(Math.abs(last.profit)), year, last.profit < 0),
    box("Profit margin", margin === null ? "—" : `${margin.toFixed(1)}%`, "profit per ₹100 of revenue", margin < 0),
    box("Best revenue year", fyLabel(best.year), money(best.revenue)),
    box("Profitable years", `${profitable} of ${accounts.length}`, "years with accounts"),
  );
}

let chartData = [];

function renderCharts(rows) {
  chartData = rows;
  $("#money").hidden = !rows.length;
  $("#footnote").hidden = !rows.some((r) => r.corrected);
  drawCharts();
  renderTable(rows);
}

function drawCharts() {
  if (!chartData.length) return;
  const short = (label) => label.length > 7 ? "gap" : label.slice(2);
  const series = (value) => chartData.map((r) =>
    r.missing || value(r) === null
      ? { label: short(r.label), missing: true }
      : { label: short(r.label), value: value(r), marked: r.corrected });
  drawChart($("#revenue"), series((r) => r.revenue), { kind: "bar", format: compact, title: "Revenue by year" });
  drawChart($("#profit"), series((r) => r.profit), { kind: "bar", format: compact, title: "Profit and loss by year" });
  drawChart($("#margin"), series((r) => (r.revenue > 0 ? (r.profit / r.revenue) * 100 : null)),
    { kind: "line", format: (v) => `${Math.round(v)}%`, title: "Profit margin by year" });
}

function renderTable(rows) {
  const tr = (tag, cells) => el("tr", "", ...cells.map((c) => el(tag, "", c)));
  $("#table").replaceChildren(
    tr("th", ["Year", "Revenue", "Profit", "Change in revenue"]),
    ...rows.map((r) => r.missing
      ? tr("td", [r.label, "no data", "no data", "—"])
      : tr("td", [r.label + (r.corrected ? "*" : ""), money(r.revenue), money(r.profit),
          r.change === null ? "—" : `${r.change > 0 ? "+" : ""}${r.change}%`])));
}

// Who runs the company and what money came in or was borrowed.
function renderFacts(records) {
  const sorted = [...records].sort((a, b) => a.filed.localeCompare(b.filed));
  const directors = new Map();
  for (const r of sorted) {
    if (r.form === "Incorporation" && Array.isArray(r.directors))
      r.directors.forEach((name) => directors.set(clip(name, 60), `since ${date(r.filed)}`));
    if (r.form === "Director joined" && r.name) directors.set(clip(r.name, 60), `joined ${date(r.filed)}`);
    if (r.form === "Director left" && r.name) directors.set(clip(r.name, 60), `left ${date(r.filed)}`);
  }
  const money_ = sorted
    .filter((r) => ["Share allotment", "Loan registered", "Loan repaid"].includes(r.form))
    .map((r) => [
      r.form === "Share allotment" ? "Shares issued" : `${r.form === "Loan repaid" ? "Repaid to" : "Borrowed from"} ${clip(r.lender, 40) || "a lender"}`,
      `${money(r.raised_inr ?? r.amount_inr)} · ${date(r.filed)}${r.doubtful ? " (date doubtful)" : ""}`,
    ]);
  const list = (items, empty) => items.length
    ? items.slice(0, 20).map(([a, b]) => el("li", "", el("strong", "", a), el("span", "", b)))
    : [el("li", "note", empty)];
  $("#directors").replaceChildren(...list([...directors], "No director details in this file."));
  $("#funding").replaceChildren(...list(money_, "No shares or loans in this file."));
}

function renderTimeline(years) {
  $("#timeline").replaceChildren(...years.slice(0, 60).map((y) =>
    el("li", "", el("h3", "", y.label), el("ul", "", ...y.events.slice(0, 20).map((e) =>
      el("li", "", e.text, e.flag ? el("span", "tag", e.flag) : null))),
      y.events.length > 20 ? el("p", "note", `${y.events.length - 20} more filings this year.`) : null)));
}

const LEVELS = { check: "Please verify", fixed: "Handled", note: "Good to know" };

function renderIssues(issues, rejected) {
  const order = Object.keys(LEVELS);
  const sorted = [...issues].sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));
  $("#count").textContent = issues.length ? `${issues.length} things we noticed in the filings.` : "No problems found by our checks.";
  $("#issues").replaceChildren(...sorted.slice(0, 30).map((i) =>
    el("li", `issue ${i.level}`, el("span", "tag", LEVELS[i.level]), el("h3", "", i.title), el("p", "", i.found), el("p", "action", i.action))));
  if (rejected.length) $("#issues").append(el("li", "issue check", el("h3", "", `${rejected.length} ${rejected.length === 1 ? "filing" : "filings"} could not be read`), rejectedList(rejected)));
}

function rejectedList(rejected) {
  return el("ul", "", ...rejected.slice(0, 20).map((r) => el("li", "", `Row ${r.row} (${clip(r.id, 30)}): ${r.reason}`)),
    rejected.length > 20 ? el("li", "", `…and ${rejected.length - 20} more.`) : null);
}

async function loadSample() {
  try {
    const response = await fetch("filings.json");
    if (!response.ok) throw new Error();
    show(await response.text());
  } catch {
    $("#story").hidden = true;
    fail("The sample could not be loaded.");
  }
}

$("#file").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  event.target.value = ""; // lets the same file be chosen again
  if (!file) return;
  if (file.size > 5_000_000) { $("#story").hidden = true; return fail("That file is over 5 MB."); }
  show(await file.text());
});
async function loadExample(path) {
  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error();
    show(await response.text());
  } catch {
    $("#story").hidden = true;
    fail("That example could not be loaded.");
  }
}

$("#sample").addEventListener("change", (event) => loadExample(event.target.value));

// The browser's print window can save the page as a PDF, so no library is needed.
$("#download").addEventListener("click", () => window.print());

// The report must be complete, so open the table before printing.
let tableWasOpen = false;
window.addEventListener("beforeprint", () => {
  const table = $("details");
  tableWasOpen = table.open;
  table.open = true;
  $("#printed").textContent = `Report created on ${date(new Date().toISOString())} from the filings file.`;
});
window.addEventListener("afterprint", () => { $("details").open = tableWasOpen; });

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(drawCharts, 150);
});
loadSample();
