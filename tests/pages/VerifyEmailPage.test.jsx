import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import VerifyEmailPage from "../../src/pages/VerifyEmailPage";
import { verifyUserEmail } from "../../src/services/userService";

vi.mock("../../src/services/userService", () => ({
  verifyUserEmail: vi.fn()
}));

describe("VerifyEmailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reads token from query params and verifies email", async () => {
    verifyUserEmail.mockResolvedValue({});

    render(
      <MemoryRouter initialEntries={["/verify-email?token=verify-999"]}>
        <VerifyEmailPage />
      </MemoryRouter>
    );

    expect(screen.getByLabelText("Verification Token")).toHaveValue("verify-999");

    fireEvent.click(screen.getByRole("button", { name: "Verify Email" }));

    await waitFor(() => {
      expect(verifyUserEmail).toHaveBeenCalledWith("verify-999");
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Email verified successfully!"
    );
  });

  it("shows validation error when token is blank", () => {
    const { container } = render(
      <MemoryRouter>
        <VerifyEmailPage />
      </MemoryRouter>
    );

    fireEvent.submit(container.querySelector("form"));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter a verification token."
    );
  });
});
