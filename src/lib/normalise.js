import { toISODate } from "./date.js";

const TO_RUPEES = { rupees: 1, lakhs: 1e5, crores: 1e7 };

// Gives every filing the same date format and every amount in rupees.
export function normalise(filings) {
  return filings.map((f) => {
    const record = { ...f, id: String(f.id), filed: toISODate(f.filed) };
    if (f.form === "Accounts") {
      record.year = Number(f.financial_year.slice(0, 4));
      record.revenue = Math.round(f.revenue * TO_RUPEES[f.unit]);
      record.profit = Math.round(f.profit * TO_RUPEES[f.unit]);
    }
    return record;
  });
}
