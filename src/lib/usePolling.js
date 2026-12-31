import { useEffect, useRef } from "react";

// Calls `callback` every `ms` milliseconds while the tab is visible, and once
// more as soon as a hidden tab becomes visible again.
export function usePolling(callback, ms, enabled = true) {
  const saved = useRef(callback);

  useEffect(() => {
    saved.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) saved.current();
    }, ms);
    function onVisibilityChange() {
      if (!document.hidden) saved.current();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [ms, enabled]);
}
