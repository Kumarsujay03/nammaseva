import { useEffect, useRef } from "react";
import { matchPath, useLocation, useNavigationType } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";

const TITLES = [
  ["/", "titleHome"],
  ["/workers", "titleDirectory"],
  ["/workers/:id", "titleWorker"],
  ["/register", "titleRegister"],
  ["/my-profile", "titleWorkerDashboard"],
  ["/my-account", "titleCustomerAccount"],
  ["/book/:workerId", "titleBooking"],
  ["/admin", "titleAdmin"],
  ["/about", "titleAbout"],
  ["/contact", "titleContact"],
  ["/privacy", "titlePrivacy"],
  ["/terms", "titleTerms"],
];

const HASH_WAIT_MS = 1000;

function prefersReducedMotion() {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToTop() {
  try {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  } catch {
    window.scrollTo(0, 0);
  }
}

// Page titles, scroll to top on a new page and scroll to #section links.
// Back and forward are left to the browser, which restores its own position.
export default function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { language, t } = useLanguage();
  const previous = useRef(null);

  useEffect(() => {
    const match = TITLES.find(([pattern]) => matchPath({ path: pattern, end: true }, location.pathname));
    const key = match ? match[1] : "titleNotFound";
    document.title = key === "titleHome" ? `Namma Seva | ${t(key)}` : `${t(key)} | Namma Seva`;
  }, [location.pathname, language, t]);

  useEffect(() => {
    const before = previous.current;
    previous.current = { pathname: location.pathname, hash: location.hash };
    if (navigationType === "POP") return undefined;
    if (before && before.pathname === location.pathname && before.hash === location.hash) return undefined;

    if (!location.hash) {
      scrollToTop();
      return undefined;
    }

    // Pages load lazily, so the target may appear a few frames later.
    const id = decodeURIComponent(location.hash.slice(1));
    const started = Date.now();
    let frame = 0;
    function attempt() {
      const target = document.getElementById(id);
      if (target) {
        if (typeof target.scrollIntoView === "function") {
          target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
        }
        return;
      }
      if (Date.now() - started < HASH_WAIT_MS) frame = window.requestAnimationFrame(attempt);
    }
    attempt();
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.hash, navigationType]);

  return null;
}
