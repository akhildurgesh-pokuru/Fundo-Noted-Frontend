import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";
import { getToken } from "../src/utils/token";

vi.mock("../src/utils/token", () => ({
  getToken: vi.fn(),
  removeToken: vi.fn(),
  saveToken: vi.fn()
}));

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getToken.mockReturnValue(null);
  });

  it("renders login route at /login", () => {
    window.history.pushState({}, "", "/login");
    render(<App />);
    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
  });

  it("renders register route at /register", () => {
    window.history.pushState({}, "", "/register");
    render(<App />);
    expect(
      screen.getByRole("heading", { name: "Create Account" })
    ).toBeInTheDocument();
  });

  it("redirects unauthenticated access from /dashboard to /login", () => {
    window.history.pushState({}, "", "/dashboard");
    render(<App />);
    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
  });
});
