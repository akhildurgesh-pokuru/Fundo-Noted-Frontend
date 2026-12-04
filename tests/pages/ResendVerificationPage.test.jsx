import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ResendVerificationPage from "../../src/pages/ResendVerificationPage";
import { resendVerificationEmail } from "../../src/services/userService";

vi.mock("../../src/services/userService", () => ({
  resendVerificationEmail: vi.fn()
}));

describe("ResendVerificationPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submits email and displays status message", async () => {
    resendVerificationEmail.mockResolvedValue({});

    render(
      <MemoryRouter>
        <ResendVerificationPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "  ada@example.com " }
    });
    fireEvent.click(screen.getByRole("button", { name: "Resend Email" }));

    await waitFor(() => {
      expect(resendVerificationEmail).toHaveBeenCalledWith("ada@example.com");
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Request completed. Check Mailpit for a verification email."
    );
  });
});
