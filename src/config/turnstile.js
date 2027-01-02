const configuredSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

export const turnstileSiteKey = configuredSiteKey || "";
export function isShowcaseMode() {
  return import.meta.env.VITE_SHOWCASE_MODE === "true";
}
