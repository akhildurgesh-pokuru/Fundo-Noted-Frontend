import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "../../src/pages/LoginPage";
import { loginUser } from "../../src/services/authService";

const mockNavigate = vi.fn();

vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

vi.mock("../../src/services/authService", () => ({
  loginUser: vi.fn()
}));

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("logs in user and navigates to dashboard", async () => {
    loginUser.mockResolvedValue({ token: "jwt" });

    render(
      <MemoryRouter
        initialEntries={[{ pathname: "/login", state: { message: "Please log in" } }]}
      >
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.getByRole("status")).toHaveTextContent("Please log in");

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "  user@example.com " }
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "secret123" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    await waitFor(() => {
      expect(loginUser).toHaveBeenCalledWith("user@example.com", "secret123");
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard", { replace: true });
    });
  });

  it("shows backend error message on failed login", async () => {
    loginUser.mockRejectedValue({
      response: { data: { message: "Invalid credentials" } }
    });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "user@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrong" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid credentials"
    );
  });
});
