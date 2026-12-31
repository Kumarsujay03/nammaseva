import { describe, expect, it } from "vitest";
import { AppError, describeError } from "./errors";

const t = (key) => `t:${key}`;

describe("describeError", () => {
  it("hides the browser's wording for a lost connection", () => {
    expect(describeError(new TypeError("Failed to fetch"), t, "en", "registrationError")).toBe("t:registrationError");
    expect(describeError({ message: "TypeError: Load failed" }, t, "en", "loadError")).toBe("t:loadError");
  });

  it("shows server messages in English and the translated fallback in Kannada", () => {
    const error = new Error("Too many registration attempts.");
    expect(describeError(error, t, "en", "registrationError")).toBe("Too many registration attempts.");
    expect(describeError(error, t, "kn", "registrationError")).toBe("t:registrationError");
    expect(describeError(new AppError("signInFirst"), t, "en", "x")).toBe("t:signInFirst");
  });
});
