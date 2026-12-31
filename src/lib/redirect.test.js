import { safeRedirect } from "./redirect";
import { localDateString } from "./format";

test("accepts same-site paths", () => {
  expect(safeRedirect("/register")).toBe("/register");
  expect(safeRedirect("/book/abc?x=1#top")).toBe("/book/abc?x=1#top");
});

test.each([null, undefined, "", "register", "//evil.example", "/\\evil.example", "https://evil.example", "javascript:alert(1)", "/ok\nbad"])("rejects %s", (value) => {
  expect(safeRedirect(value)).toBeNull();
});

test("the local date uses the local calendar day, not UTC", () => {
  expect(localDateString(new Date(2026, 11, 31, 23, 30))).toBe("2026-12-31");
  expect(localDateString(new Date(2027, 0, 1, 0, 5))).toBe("2027-01-01");
});
