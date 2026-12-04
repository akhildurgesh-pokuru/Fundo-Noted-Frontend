import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RegisterPage from "../../src/pages/RegisterPage";
import { registerUser } from "../../src/services/authService";

const mockNavigate = vi.fn();

vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

vi.mock("../../src/services/authService", () => ({
  registerUser: vi.fn()
}));

describe("RegisterPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates password confirmation and submits registration", async () => {
    registerUser.mockResolvedValue({ id: 1 });

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Ada" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Lovelace" }
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ada@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "Password123" }
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "Mismatch123" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Register" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Passwords do not match.");

    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "Password123" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Register" }));

    await waitFor(() => {
      expect(registerUser).toHaveBeenCalledWith({
        firstName: "Ada",
        lastName: "Lovelace",
        email: "ada@example.com",
        password: "Password123"
      });
      expect(mockNavigate).toHaveBeenCalledWith("/login", {
        replace: true,
        state: {
          message:
            "Registration successful! Please log in, or verify your email if required."
        }
      });
    });
  });
});
