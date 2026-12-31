export function localeFor(language) {
  return language === "kn" ? "kn-IN" : "en-IN";
}

// "2026-12-31" in the visitor's own time zone (toISOString would give UTC).
export function localDateString(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function toDate(value) {
  if (value instanceof Date) return value;
  const text = String(value ?? "");
  // A plain date such as "2027-01-05" is a calendar day, not UTC midnight.
  const plain = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (plain) return new Date(Number(plain[1]), Number(plain[2]) - 1, Number(plain[3]));
  return new Date(text);
}

export function formatDate(value, language) {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(localeFor(language), { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(value, language) {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(localeFor(language), { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

export function formatPrice(value, language) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "";
  return `₹${amount.toLocaleString(localeFor(language), { maximumFractionDigits: 2 })}`;
}
