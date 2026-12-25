// Accepts 2019-10-29 or 29/10/2019. Returns 2019-10-29, or null if not a real date.
export function toISODate(value) {
  if (typeof value !== "string") return null;
  const slash = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const iso = slash ? `${slash[3]}-${slash[2]}-${slash[1]}` : value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const date = new Date(iso);
  const real = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso);
  return real ? iso : null;
}
