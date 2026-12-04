import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProfilePage from "../../src/pages/ProfilePage";
import {
  getUserProfile,
  updateUserProfile
} from "../../src/services/userService";

vi.mock("../../src/services/userService", () => ({
  getUserProfile: vi.fn(),
  updateUserProfile: vi.fn()
}));

describe("ProfilePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads and updates user profile", async () => {
    getUserProfile
      .mockResolvedValueOnce({
        email: "ada@example.com",
        firstName: "Ada",
        lastName: "Lovelace"
      })
      .mockResolvedValueOnce({
        email: "ada@example.com",
        firstName: "Grace",
        lastName: "Hopper"
      });
    updateUserProfile.mockResolvedValue({});

    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    );

    expect(await screen.findByText("ada@example.com")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Grace" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Hopper" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Update Profile" }));

    await waitFor(() => {
      expect(updateUserProfile).toHaveBeenCalledWith({
        firstName: "Grace",
        lastName: "Hopper"
      });
    });
    expect(
      await screen.findByText("Profile updated successfully!")
    ).toBeInTheDocument();
  });

  it("shows error state when loading profile fails", async () => {
    getUserProfile.mockRejectedValue({ response: { status: 500, data: {} } });

    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to load your profile."
    );
  });
});
