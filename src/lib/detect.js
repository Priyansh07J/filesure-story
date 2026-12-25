import { money, date, clip, startYear, fyLabel } from "./format.js";

// Finds suspicious data. Returns the records to use and a list of issues.
// Nothing is changed silently: every change also adds an issue.
export function detect(input, today = new Date()) {
  const issues = [];
  const add = (level, title, found, action) => issues.push({ level, title, found, action });

  const records = removeDuplicates(input, add);
  const accounts = latestAccounts(records, add);
  fixUnitSlips(accounts, add);
  findMissingYears(accounts, add);
  checkLoans(records, add);
  checkAnnualReturns(records, accounts, add);
  checkPartYear(records, accounts, add);
  checkLatestYear(accounts, today, add);

  return { records, accounts, issues };
}

function removeDuplicates(records, add) {
  const seen = new Map();
  const kept = [];
  for (const r of records) {
    const key = JSON.stringify(Object.entries(r).sort(([a], [b]) => a.localeCompare(b)));
    const earlier = seen.get(r.id);
    if (earlier?.has(key)) {
      add("fixed", "Same filing listed twice", `Filing ${clip(r.id, 30)} appears more than once with the same details.`, "Counted once.");
      continue;
    }
    if (earlier) add("check", "One ID, different details", `Filing ID ${clip(r.id, 30)} is used by records that do not match.`, "Both are kept. Please verify.");
    if (earlier) earlier.add(key);
    else seen.set(r.id, new Set([key]));
    kept.push(r);
  }
  return kept;
}

// One set of accounts per year: the one filed last wins.
function latestAccounts(records, add) {
  const byYear = new Map();
  const sorted = records.filter((r) => r.form === "Accounts").sort((a, b) => a.filed.localeCompare(b.filed));
  for (const r of sorted) {
    const old = byYear.get(r.year);
    if (old) {
      add("fixed", `${fyLabel(r.year)} accounts were filed again`,
        `Revenue went from ${money(old.revenue)} to ${money(r.revenue)}, profit from ${money(old.profit)} to ${money(r.profit)}.`,
        `Using the later filing, dated ${date(r.filed)}.`);
    }
    byYear.set(r.year, { ...r, previous: old });
  }
  return [...byYear.values()].sort((a, b) => a.year - b.year);
}

// A year 20 times smaller than both neighbours, which fits when multiplied
// by 100, was probably typed in lakhs when it meant crores.
function fixUnitSlips(accounts, add) {
  const original = accounts.map((a) => a.revenue);
  for (let i = 1; i < accounts.length - 1; i++) {
    const [before, now, after] = [original[i - 1], original[i], original[i + 1]];
    const fixed = now * 100;
    const tooSmall = before > now * 20 && after > now * 20;
    const fitsAfterFix = fixed > Math.min(before, after) / 3 && fixed < Math.max(before, after) * 3;
    if (accounts[i].unit !== "lakhs" || !tooSmall || !fitsAfterFix) continue;

    const a = accounts[i];
    add("check", `${fyLabel(a.year)} looks like the wrong unit`,
      `The filing says revenue ${money(a.revenue)} and profit ${money(a.profit)}, about 100 times smaller than the years around it.`,
      `Shown as crores (${money(fixed)}) and marked with *. Please check the original document.`);
    accounts[i] = { ...a, revenue: fixed, profit: a.profit * 100, corrected: true };
  }
}

function findMissingYears(accounts, add) {
  for (let i = 1; i < accounts.length; i++) {
    const from = accounts[i - 1].year + 1;
    const to = accounts[i].year - 1;
    if (to < from) continue;
    const span = from === to ? fyLabel(from) : `${fyLabel(from)} to ${fyLabel(to)}`;
    add("check", `No accounts for ${span}`, "There are accounts before and after, but none for this period.", "Left as a gap. Nothing is estimated.");
  }
}

function checkLoans(records, add) {
  const open = records.filter((r) => r.form === "Loan registered").sort((a, b) => a.filed.localeCompare(b.filed));
  const repaid = records.filter((r) => r.form === "Loan repaid").sort((a, b) => a.filed.localeCompare(b.filed));
  const same = (a, b) => a.lender === b.lender && a.amount_inr === b.amount_inr;

  for (const r of repaid) {
    const match = open.findIndex((l) => same(l, r) && l.filed <= r.filed);
    if (match >= 0) { open.splice(match, 1); continue; }

    r.doubtful = true;
    const later = open.find((l) => same(l, r));
    const found = later
      ? `The ${money(r.amount_inr)} loan is shown repaid on ${date(r.filed)}, but registered later, on ${date(later.filed)}.`
      : `A loan of ${money(r.amount_inr)} is shown repaid on ${date(r.filed)} with no matching registration.`;
    add("check", "Loan dates do not add up", found + idClue(records, r), "Shown as filed, marked doubtful. The loan period is not calculated.");
  }
}

// IDs are usually issued in order, so neighbouring IDs hint at the real date.
function idClue(records, record) {
  const number = (r) => Number(String(r.id).replace(/\D/g, ""));
  const sorted = [...records].sort((a, b) => number(a) - number(b));
  const i = sorted.indexOf(record);
  const before = sorted[i - 1];
  const after = sorted[i + 1];
  if (!before || !after || (record.filed >= before.filed && record.filed <= after.filed)) return "";
  return ` Its ID sits between filings dated ${date(before.filed)} and ${date(after.filed)}, so the date may be wrong.`;
}

function checkAnnualReturns(records, accounts, add) {
  const have = new Set(records.filter((r) => r.form === "Annual return").map((r) => r.financial_year));
  if (!have.size) return;
  const missing = accounts.map((a) => fyLabel(a.year)).filter((y) => !have.has(y));
  if (!missing.length) return;
  const list = missing.slice(0, 8).join(", ") + (missing.length > 8 ? " and more" : "");
  add("note", "Some annual returns are not here", `None in this data for ${list}.`, "This does not prove they were never filed.");
}

function checkPartYear(records, accounts, add) {
  const born = records.find((r) => r.form === "Incorporation");
  const first = accounts[0];
  if (!born || !first || startYear(born.filed) !== first.year || born.filed.slice(5) <= "04-01") return;
  add("note", `${fyLabel(first.year)} was a part year`, `The company started on ${date(born.filed)}.`, "Growth from this year is not shown as a percentage.");
  first.partYear = true;
}

// Accounts are normally due by about 30 October after the year ends.
function checkLatestYear(accounts, today, add) {
  const last = accounts.at(-1);
  if (!last || today <= new Date(Date.UTC(last.year + 2, 9, 30))) return;
  add("note", `Nothing yet for ${fyLabel(last.year + 1)}`, "These accounts would normally be due by now.", "The data may simply stop earlier. Check the official record.");
}
