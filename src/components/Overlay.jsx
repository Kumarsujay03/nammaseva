import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiX } from "react-icons/fi";

const EXIT_MS = 240;
const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function focusableIn(node) {
  return Array.from(node.querySelectorAll(FOCUSABLE)).filter((element) => !element.closest("[hidden]"));
}

// A modal panel used for the navigation drawer (side="end") and the filter
// sheet (side="bottom"). It traps focus, closes on Escape and on a tap on the
// backdrop, locks the page scroll and gives focus back when it closes.
export default function Overlay({ open, onClose, id, title, closeLabel, side = "end", returnFocusRef, footer, children }) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const titleId = `${id}-title`;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Keep the panel in the page while it slides out.
  useEffect(() => {
    if (open) {
      setMounted(true);
      let second = 0;
      const first = window.requestAnimationFrame(() => {
        second = window.requestAnimationFrame(() => setShown(true));
      });
      return () => {
        window.cancelAnimationFrame(first);
        window.cancelAnimationFrame(second);
      };
    }
    setShown(false);
    const timer = window.setTimeout(() => setMounted(false), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Focus moves in, stays in, and returns to the button that opened the panel.
  useEffect(() => {
    if (!open || !mounted || !panelRef.current) return undefined;
    const panel = panelRef.current;
    const previous = document.activeElement;
    const [first] = focusableIn(panel);
    (first || panel).focus();

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusableIn(panel);
      if (!items.length) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === firstItem || document.activeElement === panel)) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    }

    function onFocusIn(event) {
      if (!panel.contains(event.target)) {
        const [firstItem] = focusableIn(panel);
        (firstItem || panel).focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      const target = returnFocusRef?.current || previous;
      if (target && typeof target.focus === "function") target.focus();
    };
  }, [open, mounted, returnFocusRef]);

  // Lock the page behind the panel.
  useEffect(() => {
    if (!open) return undefined;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open]);

  if (!mounted) return null;

  return createPortal(
    <div className={`overlay overlay-${side}`} data-state={shown && open ? "open" : "closed"}>
      <div className="overlay-backdrop" aria-hidden="true" onClick={() => onCloseRef.current()} />
      <div
        ref={panelRef}
        id={id}
        className="overlay-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="overlay-head">
          <h2 id={titleId} className="overlay-title">{title}</h2>
          <button type="button" className="icon-button" aria-label={closeLabel} onClick={() => onCloseRef.current()}>
            <FiX aria-hidden="true" />
          </button>
        </div>
        <div className="overlay-body">{children}</div>
        {footer && <div className="overlay-foot">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
