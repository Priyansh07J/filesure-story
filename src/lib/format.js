export function money(rupees) {
  if (!Number.isFinite(rupees)) return "not stated";
  const sign = rupees < 0 ? "−" : "";
  const n = Math.abs(rupees);
  const short = (v) => v.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  if (n >= 1e7) return `${sign}₹${short(n / 1e7)} crore`;
  if (n >= 1e5) return `${sign}₹${short(n / 1e5)} lakh`;
  return `${sign}₹${short(n)}`;
}

export function date(iso) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
}

export function clip(value, max = 100) {
  const text = String(value ?? "").trim();
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

// Indian financial year runs April to March.
export const startYear = (iso) => Number(iso.slice(0, 4)) - (Number(iso.slice(5, 7)) < 4 ? 1 : 0);
export const fyLabel = (year) => `${year}-${String((year + 1) % 100).padStart(2, "0")}`;
