import { useEffect, useRef } from "react";

// Reveals a section once when it scrolls into view. The content is visible by
// default: the hidden start state is only added once the observer exists, so
// slow JavaScript, old browsers and tests always see the content.
export function useReveal() {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window.IntersectionObserver !== "function") return undefined;
    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight) return undefined;

    node.setAttribute("data-reveal", "waiting");
    const observer = new window.IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        node.setAttribute("data-reveal", "shown");
        observer.disconnect();
      }
    }, { rootMargin: "0px 0px -10% 0px" });
    observer.observe(node);
    return () => {
      observer.disconnect();
      node.removeAttribute("data-reveal");
    };
  }, []);

  return ref;
}
