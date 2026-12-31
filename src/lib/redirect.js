// Only same-site paths: "/my-account" yes; "//evil.example", "/\evil", "https://…" no.
export function safeRedirect(value) {
  if (typeof value !== "string") return null;
  const path = value.trim();
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return null;
  if (/[\u0000-\u001f\u007f]/.test(path)) return null;
  return path;
}
