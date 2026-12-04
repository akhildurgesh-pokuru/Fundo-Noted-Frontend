import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ForgotPasswordPage from "../../src/pages/ForgotPasswordPage";
import { forgotPassword } from "../../src/services/userService";

vi.mock("../../src/services/userService", () => ({
  forgotPassword: vi.fn()
}));

describe("ForgotPasswordPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submits email and shows confirmation message", async () => {
    forgotPassword.mockResolvedValue({});

    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "  ada@example.com  " }
    });
    fireEvent.click(screen.getByRole("button", { name: "Request Reset" }));

    await waitFor(() => {
      expect(forgotPassword).toHaveBeenCalledWith("ada@example.com");
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Request received. If the account is eligible, check your email for reset instructions."
    );
  });

  it("displays API error when request fails", async () => {
    forgotPassword.mockRejectedValue({
      response: { data: { message: "Rate limit exceeded" } }
    });

    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ada@example.com" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Request Reset" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Rate limit exceeded"
    );
  });
});
