import { money, date, clip, startYear, fyLabel } from "./format.js";

// Builds the chart rows. Missing years become rows with no figures.
export function chartRows(accounts) {
  const rows = [];
  accounts.forEach((a, i) => {
    const prev = accounts[i - 1];
    if (prev) {
      const gap = a.year - prev.year - 1;
      if (gap > 0) rows.push({ label: gap === 1 ? fyLabel(prev.year + 1) : `${fyLabel(prev.year + 1)} to ${fyLabel(a.year - 1)}`, missing: true });
    }
    const comparable = prev && a.year - prev.year === 1 && !prev.partYear && prev.revenue > 0;
    const change = comparable ? Math.round((a.revenue / prev.revenue - 1) * 100) : null;
    rows.push({ ...a, label: fyLabel(a.year), change });
  });
  return rows;
}

export function headline(accounts) {
  if (!accounts.length) return "There are no accounts in this file, so revenue and profit cannot be shown.";
  const first = accounts[0];
  const last = accounts.at(-1);
  const losses = accounts.filter((a) => a.profit < 0).length;
  const lossText = losses === 0 ? "with no loss-making year on record" : `with ${losses} loss-making ${losses === 1 ? "year" : "years"}`;
  if (accounts.length === 1) return `Revenue was ${money(first.revenue)} in ${fyLabel(first.year)}.`;
  const verb = last.revenue > first.revenue ? "grew" : last.revenue < first.revenue ? "fell" : "moved";
  return `Revenue ${verb} from ${money(first.revenue)} in ${fyLabel(first.year)} to ${money(last.revenue)} in ${fyLabel(last.year)}, ${lossText}.`;
}

// One group of plain sentences per financial year, oldest first.
export function timeline(records, accounts) {
  const years = new Map();
  const put = (year, order, text, flag) => {
    if (!years.has(year)) years.set(year, []);
    years.get(year).push({ order, text, flag });
  };

  for (const a of accounts) {
    const result = a.profit < 0 ? `lost ${money(-a.profit)}` : `made ${money(a.profit)} profit`;
    put(a.year, "9999", `Earned ${money(a.revenue)} in revenue and ${result}.`, a.corrected ? "Unit corrected" : "");
  }
  for (const r of records) {
    if (r.form === "Accounts") continue;
    // An annual return belongs to the year it covers, not the year it was filed.
    const covers = /^\d{4}-\d{2}$/.test(r.financial_year) ? Number(r.financial_year.slice(0, 4)) : startYear(r.filed);
    put(covers, r.filed, `${sentence(r)} (filed ${date(r.filed)})`, r.doubtful ? "Date doubtful" : "");
  }

  return [...years.entries()]
    .sort(([a], [b]) => a - b)
    .map(([year, events]) => ({ label: fyLabel(year), events: events.sort((a, b) => a.order.localeCompare(b.order)) }));
}

function sentence(r) {
  const name = clip(r.name, 80) || "A director";
  const lender = clip(r.lender, 80) || "a lender";
  switch (r.form) {
    case "Incorporation": {
      const who = Array.isArray(r.directors) && r.directors.length
        ? ` with directors ${clip(r.directors.join(", "), 150)}` : "";
      return `Company started${who} and capital of ${money(r.capital_inr)}.`;
    }
    case "Share allotment": return `Raised ${money(r.raised_inr)} by issuing new shares.`;
    case "Loan registered": return `Took a loan of ${money(r.amount_inr)} from ${lender}.`;
    case "Loan repaid": return `Repaid a loan of ${money(r.amount_inr)} to ${lender}.`;
    case "Director joined": return `${name} joined as director.`;
    case "Director left": return `${name} left as director.`;
    case "Annual return": return Number.isFinite(r.shareholders)
      ? `Annual return showed ${r.shareholders} shareholders.` : "Annual return filed.";
    default: return `${clip(r.form, 60)} filed.`;
  }
}
