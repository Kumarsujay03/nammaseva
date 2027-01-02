import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, vi } from "vitest";
import App from "./App";
import { demoWorkers } from "./data/demoWorkers";
import { getCategory, workerMatchesCategory } from "./data/categories";

beforeEach(() => {
  localStorage.setItem("namma-seva-language", "en");
});

function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

test("renders the Namma Seva landing page", async () => {
  const { container } = renderApp();
  expect(await screen.findByRole("heading", { name: /find a trusted worker in tumakuru/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Services" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /short-term work/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /how it works/i })).toBeInTheDocument();
  expect(container.querySelectorAll(".short-term-card")).toHaveLength(14);
  const serviceImages = container.querySelectorAll(".short-term-card img");
  expect(serviceImages).toHaveLength(14);
  expect(Array.from(serviceImages).every((image) => image.getAttribute("src"))).toBe(true);
  expect(container.querySelector(".sidebar-backdrop")).toBeNull();
});

test("shows the same navigation with language button on the home page", async () => {
  renderApp();
  await screen.findByRole("heading", { name: /find a trusted worker/i });
  const nav = screen.getAllByRole("navigation", { name: /main navigation/i })[0];
  expect(within(nav).getByRole("link", { name: "Post a job" })).toHaveAttribute("href", "/my-account#work-requests");
  expect(screen.getByRole("button", { name: /switch language/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Account" })).toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: "Register as a worker" }).length).toBeGreaterThan(0);
});

test("sends a popular service to the worker directory by category", async () => {
  renderApp();
  const chips = await screen.findByRole("group", { name: /popular services/i });
  fireEvent.click(within(chips).getByRole("link", { name: "Home Cleaning" }));

  expect(await screen.findByRole("heading", { name: /find local workers/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Home Cleaning/ })).toHaveAttribute("aria-pressed", "true");
  expect(await screen.findByRole("heading", { name: "Mala (Demo)" })).toBeInTheDocument();
});

test("opens and closes the menu drawer and the account menu with Escape", async () => {
  renderApp();
  const menuButton = await screen.findByRole("button", { name: "Menu" });
  expect(menuButton).toHaveAttribute("aria-expanded", "false");

  fireEvent.click(menuButton);
  expect(await screen.findByRole("dialog", { name: "Menu" })).toBeInTheDocument();
  expect(menuButton).toHaveAttribute("aria-expanded", "true");
  fireEvent.keyDown(document, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(menuButton).toHaveAttribute("aria-expanded", "false");
  expect(menuButton).toHaveFocus();

  const accountButton = screen.getByRole("button", { name: "Account" });
  fireEvent.click(accountButton);
  expect(accountButton).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("link", { name: "My bookings" })).toBeVisible();
  fireEvent.keyDown(document, { key: "Escape" });
  expect(accountButton).toHaveAttribute("aria-expanded", "false");
});

test("does not mark Post a job as the current page on the bookings page", async () => {
  renderApp("/my-account");
  const nav = (await screen.findAllByRole("navigation", { name: /main navigation/i }))[0];
  expect(within(nav).getByRole("link", { name: "Post a job" })).not.toHaveAttribute("aria-current");
});

test("shows a not-found page for an unknown address", async () => {
  renderApp("/no-such-page");
  expect(await screen.findByRole("heading", { name: /page not found/i })).toBeInTheDocument();
  const main = screen.getByRole("main");
  expect(within(main).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  expect(within(main).getByRole("link", { name: "Find workers" })).toHaveAttribute("href", "/workers");
});

test("every worker link on the home page finds at least one demo worker", async () => {
  const { container } = renderApp();
  await screen.findByRole("heading", { name: /find a trusted worker/i });
  const links = Array.from(container.querySelectorAll("main a[href^='/workers']"));
  expect(links.length).toBeGreaterThan(20);
  for (const link of links) {
    const url = new URL(link.getAttribute("href"), "http://localhost");
    if (url.pathname !== "/workers") continue;
    const id = url.searchParams.get("category");
    if (!id) {
      expect(url.search).toBe("");
      continue;
    }
    const category = getCategory(id);
    expect(category, `unknown category ${id}`).not.toBeNull();
    expect(demoWorkers.some((worker) => workerMatchesCategory(worker, category)), `no demo worker for ${id}`).toBe(true);
  }
});

test("offers every category in worker registration and stores the English name", async () => {
  renderApp("/register");
  const profession = await screen.findByLabelText(/primary profession/i);

  for (const service of ["Mehendi Artist", "Home Baker", "Photographer", "Makeup Artist", "Tailoring Service", "Tuition Teacher", "Rangoli Artist", "Pet Sitter", "Car Washing Service", "Home Cook", "Event Decorator", "Beauty Service Provider", "Mobile Repair Service", "Yoga Instructor", "Home Cleaning", "Salon & Grooming", "Pest Control", "AC Repair"]) {
    expect(profession).toHaveTextContent(service);
  }
  expect(within(profession).getByRole("option", { name: "Pest Control" })).toHaveValue("Pest Control");
});

test("moves focus to the first invalid registration field", async () => {
  renderApp("/register");
  const submit = await screen.findByRole("button", { name: /list my profile/i });
  fireEvent.click(submit);
  const name = await screen.findByLabelText(/full name/i);
  await waitFor(() => expect(name).toHaveFocus());
  expect(name).toHaveAttribute("aria-invalid", "true");
  expect(name).toHaveAttribute("aria-describedby", "reg-name-error");
});

test("provides an owner sign-in route", async () => {
  renderApp("/admin");
  expect(await screen.findByRole("heading", { name: /owner dashboard/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/owner email/i)).toBeInTheDocument();
});

test("lets visitors switch the worker directory to a Tumakuru map", async () => {
  renderApp("/workers");

  fireEvent.click(await screen.findByRole("button", { name: "Map" }));

  expect(screen.getByTitle("Map of Tumakuru")).toBeInTheDocument();
  expect(screen.getByText(/not an individual worker/i)).toBeInTheDocument();
});

test("opens the phone filter sheet with a worker count and clears filters", async () => {
  renderApp("/workers");
  const filtersButton = await screen.findByRole("button", { name: /^Filters \(0\)/ });
  fireEvent.click(filtersButton);
  const sheet = await screen.findByRole("dialog", { name: "Filters" });
  expect(within(sheet).getByRole("button", { name: /show \d+ workers/i })).toBeInTheDocument();
  fireEvent.click(within(sheet).getByLabelText(/verified listings only/i));
  await waitFor(() => expect(screen.getByRole("button", { name: /^Filters \(1\)/ })).toBeInTheDocument());
  fireEvent.click(within(sheet).getByRole("button", { name: "Clear filters" }));
  await waitFor(() => expect(screen.getByRole("button", { name: /^Filters \(0\)/ })).toBeInTheDocument());
});

test("disables registration and explains missing production anti-spam setup", async () => {
  vi.stubEnv("PROD", true);
  vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");

  try {
    renderApp("/register");

    expect(await screen.findByRole("alert")).toHaveTextContent(/VITE_TURNSTILE_SITE_KEY in Vercel/i);
    expect(screen.getByRole("button", { name: /list my profile/i })).toBeDisabled();
  } finally {
    vi.unstubAllEnvs();
  }
});

test("allows registration without Turnstile only when production showcase mode is enabled", async () => {
  vi.stubEnv("PROD", true);
  vi.stubEnv("VITE_SHOWCASE_MODE", "true");
  vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");

  try {
    const { container } = renderApp("/register");
    expect(await screen.findByRole("button", { name: /list my profile/i })).toBeEnabled();
    expect(screen.getByText(/showcase mode: the anti-spam check is temporarily disabled/i)).toBeInTheDocument();
    expect(container.querySelector(".turnstile-field")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /list my profile/i }));
    expect(screen.queryByText(/complete the anti-spam check before submitting/i)).not.toBeInTheDocument();
  } finally {
    vi.unstubAllEnvs();
  }
});
