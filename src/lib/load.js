const MAX_CHARS = 2_000_000;

export function load(text) {
  if (!text || !text.trim()) return fail("The file is empty.");
  if (text.length > MAX_CHARS) return fail("The file is too large (over 2 million characters).");

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return fail("This is not valid JSON.");
  }

  if (!Array.isArray(data?.filings)) return fail("No list of filings found in this file.");
  if (data.filings.length === 0) return fail("This file has no filings.");

  return {
    ok: true,
    company: String(data.company || "Unnamed company"),
    filings: data.filings,
  };
}

function fail(error) {
  return { ok: false, error };
}
