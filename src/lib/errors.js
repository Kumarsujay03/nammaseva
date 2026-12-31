// An error whose text the interface can translate: `key` is a translation key.
export class AppError extends Error {
  constructor(key, message, code = "") {
    super(message || key);
    this.name = "AppError";
    this.key = key;
    this.code = code;
  }
}

// Text to show for a failed request. Known errors are translated; messages from
// the server are shown as they are in English and replaced by the translated
// fallback in Kannada, because the server only answers in English. The browser's own
// wording for a lost connection is always replaced.
export function describeError(error, t, language, fallbackKey) {
  if (error?.key) return t(error.key);
  const offline = /failed to fetch|networkerror|load failed/i.test(error?.message || "");
  if (language === "en" && !offline && error?.message && !error.message.startsWith("Supabase is not configured")) return error.message;
  return t(fallbackKey);
}
