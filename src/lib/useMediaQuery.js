import { useEffect, useState } from "react";

// True while the media query matches. Without matchMedia (tests, very old
// browsers) it stays false, which means the phone layout.
export function useMediaQuery(query) {
  const supported = typeof window !== "undefined" && typeof window.matchMedia === "function";
  const [matches, setMatches] = useState(() => (supported ? window.matchMedia(query).matches : false));

  useEffect(() => {
    if (!supported) return undefined;
    const list = window.matchMedia(query);
    function onChange() {
      setMatches(list.matches);
    }
    onChange();
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  }, [query, supported]);

  return matches;
}
