import "@testing-library/jest-dom/vitest";

// jsdom does not implement scrolling; the scroll manager calls these.
window.scrollTo = () => {};
if (!window.HTMLElement.prototype.scrollIntoView) {
  window.HTMLElement.prototype.scrollIntoView = () => {};
}
