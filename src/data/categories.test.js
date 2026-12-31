import { categories, findCategoryForQuery, workerMatchesCategory } from "./categories";
import { demoWorkers } from "./demoWorkers";

test.each(categories.map((category) => [category.id, category]))("category %s has a demo worker that matches it", (id, category) => {
  expect(demoWorkers.some((worker) => workerMatchesCategory(worker, category))).toBe(true);
});

test("every demo worker belongs to at least one category", () => {
  for (const worker of demoWorkers) {
    expect(categories.some((category) => workerMatchesCategory(worker, category)), worker.name).toBe(true);
  }
});

test("matches whole words only for Latin terms", () => {
  const other = categories.find((category) => category.id === "other");
  const cook = categories.find((category) => category.id === "home-cook");
  const photo = categories.find((category) => category.id === "photographer");
  expect(workerMatchesCategory({ profession: "Another trade", skills: [] }, other)).toBe(false);
  expect(workerMatchesCategory({ profession: "Cookware seller", skills: [] }, cook)).toBe(false);
  expect(workerMatchesCategory({ profession: "Photocopy shop", skills: [] }, photo)).toBe(false);
  expect(workerMatchesCategory({ profession: "Cook", skills: [] }, cook)).toBe(true);
});

test("matches Kannada text by inclusion", () => {
  const plumber = categories.find((category) => category.id === "plumber");
  expect(workerMatchesCategory({ profession: "ಪ್ಲಂಬರ್ ಸೇವೆ", skills: [] }, plumber)).toBe(true);
});

test("finds a category from free text in English and Kannada", () => {
  expect(findCategoryForQuery("cleaning")?.id).toBe("home-cleaning");
  expect(findCategoryForQuery("Electrician")?.id).toBe("electrician");
  expect(findCategoryForQuery("ಪ್ಲಂಬರ್")?.id).toBe("plumber");
  expect(findCategoryForQuery("zzz")).toBeNull();
});
