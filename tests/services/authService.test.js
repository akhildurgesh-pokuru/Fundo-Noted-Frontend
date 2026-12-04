import { beforeEach, describe, expect, it, vi } from "vitest";
import apiClient from "../../src/utils/apiClient";
import { loginUser, logoutUser, registerUser } from "../../src/services/authService";
import { removeToken, saveToken } from "../../src/utils/token";

vi.mock("../../src/utils/apiClient", () => ({
  default: {
    post: vi.fn()
  }
}));

vi.mock("../../src/utils/token", () => ({
  saveToken: vi.fn(),
  removeToken: vi.fn()
}));

describe("authService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers a user with mapped fields", async () => {
    const responsePayload = { id: 1, email: "ada@example.com" };
    apiClient.post.mockResolvedValue({ data: responsePayload });

    const result = await registerUser({
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      password: "Password123!"
    });

    expect(apiClient.post).toHaveBeenCalledWith("/users/register", {
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      password: "Password123!"
    });
    expect(result).toEqual(responsePayload);
  });

  it("logs in user, saves JWT token, and returns response data", async () => {
    const loginPayload = { token: "jwt-token-xyz" };
    apiClient.post.mockResolvedValue({ data: loginPayload });

    const result = await loginUser("ada@example.com", "Password123!");

    expect(apiClient.post).toHaveBeenCalledWith("/users/login", {
      email: "ada@example.com",
      password: "Password123!"
    });
    expect(saveToken).toHaveBeenCalledWith("jwt-token-xyz");
    expect(result).toEqual(loginPayload);
  });

  it("throws an error when login response lacks a valid token", async () => {
    apiClient.post.mockResolvedValue({ data: { token: "   " } });

    await expect(loginUser("ada@example.com", "pw")).rejects.toThrow(
      "Login response did not contain the expected JWT"
    );
    expect(saveToken).not.toHaveBeenCalled();
  });

  it("clears token on logout", () => {
    logoutUser();
    expect(removeToken).toHaveBeenCalledTimes(1);
  });
});
