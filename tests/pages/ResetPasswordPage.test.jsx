import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ResetPasswordPage from "../../src/pages/ResetPasswordPage";
import { resetPassword } from "../../src/services/userService";

const mockNavigate = vi.fn();

vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

vi.mock("../../src/services/userService", () => ({
  resetPassword: vi.fn()
}));

describe("ResetPasswordPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("prefills token from URL, validates passwords, and redirects after reset", async () => {
    resetPassword.mockResolvedValue({});

    render(
      <MemoryRouter initialEntries={["/reset-password?token=reset-123"]}>
        <ResetPasswordPage />
      </MemoryRouter>
    );

    expect(screen.getByLabelText("Password Reset Token")).toHaveValue("reset-123");

    fireEvent.change(screen.getByLabelText("New Password"), {
      target: { value: "NewPass123" }
    });
    fireEvent.change(screen.getByLabelText("Confirm New Password"), {
      target: { value: "Different" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset Password" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Passwords do not match.");

    fireEvent.change(screen.getByLabelText("Confirm New Password"), {
      target: { value: "NewPass123" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset Password" }));

    await waitFor(() => {
      expect(resetPassword).toHaveBeenCalledWith("reset-123", "NewPass123");
      expect(mockNavigate).toHaveBeenCalledWith("/login", {
        replace: true,
        state: {
          message: "Password reset successful. Please log in."
        }
      });
    });
  });
});
