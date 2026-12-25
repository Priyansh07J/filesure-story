import { toISODate } from "./date.js";

const UNITS = ["rupees", "lakhs", "crores"];

export function validate(filings) {
  const valid = [];
  const rejected = [];
  filings.forEach((filing, index) => {
    const reason = problemWith(filing);
    if (reason) rejected.push({ row: index + 1, id: filing?.id ?? "no ID", reason });
    else valid.push(filing);
  });
  return { valid, rejected };
}

// Returns why a filing cannot be used, or null if it is fine.
function problemWith(f) {
  if (!f || typeof f !== "object") return "Not a filing record";
  if (!f.id) return "No filing ID";
  if (!f.form) return "No form type";
  const filed = toISODate(f.filed);
  if (!filed || filed < "1900" || filed > "2101") return "Filing date is missing or invalid";
  if (f.form !== "Accounts") return null;

  if (!isFinancialYear(f.financial_year)) return "Financial year is missing or invalid";
  if (!UNITS.includes(f.unit)) return "Unknown money unit";
  if (!Number.isFinite(f.revenue) || f.revenue < 0) return "Revenue is not a valid number";
  if (!Number.isFinite(f.profit)) return "Profit is not a valid number";
  return null;
}

// "2019-20" is valid, "2019-21" is not.
function isFinancialYear(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return false;
  const start = Number(match[1]);
  return start >= 1900 && start <= 2100 && (start + 1) % 100 === Number(match[2]);
}
