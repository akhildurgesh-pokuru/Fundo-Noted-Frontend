import { beforeEach, describe, expect, it, vi } from "vitest";
import apiClient from "../../src/utils/apiClient";
import {
  forgotPassword,
  getUserProfile,
  resendVerificationEmail,
  resetPassword,
  updateUserProfile,
  verifyUserEmail
} from "../../src/services/userService";

vi.mock("../../src/utils/apiClient", () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
    post: vi.fn()
  }
}));

describe("userService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("gets and updates user profile", async () => {
    const profile = { firstName: "Ada", lastName: "Lovelace", email: "ada@ex.com" };
    apiClient.get.mockResolvedValue({ data: profile });
    expect(await getUserProfile()).toEqual(profile);
    expect(apiClient.get).toHaveBeenCalledWith("/users/me");

    apiClient.put.mockResolvedValue({ data: { ...profile, firstName: "Grace" } });
    expect(
      await updateUserProfile({ firstName: "Grace", lastName: "Hopper" })
    ).toEqual({ ...profile, firstName: "Grace" });
    expect(apiClient.put).toHaveBeenCalledWith("/users/me", {
      firstName: "Grace",
      lastName: "Hopper"
    });
  });

  it("verifies email and resends verification email", async () => {
    apiClient.get.mockResolvedValue({ data: { verified: true } });
    expect(await verifyUserEmail("tok-1")).toEqual({ verified: true });
    expect(apiClient.get).toHaveBeenCalledWith("/users/verify-email", {
      params: { token: "tok-1" }
    });

    apiClient.post.mockResolvedValue({ data: { sent: true } });
    expect(await resendVerificationEmail("ada@ex.com")).toEqual({ sent: true });
    expect(apiClient.post).toHaveBeenCalledWith("/users/resend-verification", {
      email: "ada@ex.com"
    });
  });

  it("requests password reset and submits new password", async () => {
    apiClient.post.mockResolvedValue({ data: { ok: true } });

    expect(await forgotPassword("ada@ex.com")).toEqual({ ok: true });
    expect(apiClient.post).toHaveBeenCalledWith("/users/forgot-password", {
      email: "ada@ex.com"
    });

    expect(await resetPassword("reset-tok", "NewPass123!")).toEqual({ ok: true });
    expect(apiClient.post).toHaveBeenCalledWith("/users/reset-password", {
      token: "reset-tok",
      newPassword: "NewPass123!"
    });
  });
});
