import { isValidIndianMobile, normalizeMobile, parseExperience, parseVisitFee, buildWorkerUpdates } from "./workers";

describe("isValidIndianMobile and normalizeMobile", () => {
  test.each([
    "98765 43210",
    "9876543210",
    "+91 98765 43210",
    "+91-98765-43210",
    "91 9876543210",
    "098765 43210",
  ])("accepts %s", (value) => {
    expect(isValidIndianMobile(value)).toBe(true);
    expect(normalizeMobile(value)).toBe("9876543210");
  });

  test.each(["", "12345", "5876543210", "+1 98765 43210", "98765 4321", "abcdefghij", "987654321012"])("rejects %s", (value) => {
    expect(isValidIndianMobile(value)).toBe(false);
  });
});

describe("visit fee and experience", () => {
  test("an empty visit fee stays null and is not turned into 0", () => {
    expect(parseVisitFee("")).toBeNull();
    expect(parseVisitFee(null)).toBeNull();
    expect(parseVisitFee(undefined)).toBeNull();
    expect(parseVisitFee("0")).toBe(0);
    expect(parseVisitFee("250.5")).toBe(250.5);
    expect(Number.isNaN(parseVisitFee("-1"))).toBe(true);
    expect(Number.isNaN(parseVisitFee("abc"))).toBe(true);
  });

  test("experience is a whole number from 0 to 80", () => {
    expect(parseExperience("0")).toBe(0);
    expect(parseExperience("80")).toBe(80);
    expect(Number.isNaN(parseExperience("81"))).toBe(true);
    expect(Number.isNaN(parseExperience("2.5"))).toBe(true);
    expect(Number.isNaN(parseExperience(""))).toBe(true);
  });

  test("a saved profile with an empty fee sends null and field messages for bad input", () => {
    const form = {
      name: "Asha", phone: "+91 98765 43210", profession: "Plumber", experience: "4",
      service_areas: "Tumakuru", skills: "", languages: "Kannada", working_hours: "",
      consultation_fee: "", description: "Plumbing work",
    };
    const ok = buildWorkerUpdates(form);
    expect(ok.errors).toEqual({});
    expect(ok.updates.consultation_fee).toBeNull();
    expect(ok.updates.phone).toBe("9876543210");

    const bad = buildWorkerUpdates({ ...form, phone: "123", experience: "90", service_areas: " , ", languages: "" });
    expect(bad.errors).toMatchObject({ phone: "invalidPhone", experience: "invalidExperience", service_areas: "requiredList", languages: "requiredList" });
  });
});
