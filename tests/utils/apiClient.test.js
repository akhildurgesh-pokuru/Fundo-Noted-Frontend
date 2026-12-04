import { beforeEach, describe, expect, it, vi } from "vitest";
import apiClient from "../../src/utils/apiClient";
import { getToken } from "../../src/utils/token";

vi.mock("../../src/utils/token", () => ({
  getToken: vi.fn()
}));

describe("apiClient", () => {
  const requestInterceptor = apiClient.interceptors.request.handlers[0].fulfilled;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("configures /api as the baseURL", () => {
    expect(apiClient.defaults.baseURL).toBe("/api");
  });

  it("attaches Authorization header for protected endpoints when token exists", () => {
    getToken.mockReturnValue("jwt-123");

    const config = requestInterceptor({
      url: "/notes",
      headers: {}
    });

    expect(config.headers.Authorization).toBe("Bearer jwt-123");
  });

  it("does not attach Authorization header when token is missing", () => {
    getToken.mockReturnValue(null);

    const config = requestInterceptor({
      url: "/notes",
      headers: {}
    });

    expect(config.headers.Authorization).toBeUndefined();
  });

  it("does not attach Authorization header for public endpoints even with query params", () => {
    getToken.mockReturnValue("jwt-123");

    const loginConfig = requestInterceptor({
      url: "/users/login",
      headers: {}
    });
    const verifyConfig = requestInterceptor({
      url: "/users/verify-email?token=abc",
      headers: {}
    });

    expect(loginConfig.headers.Authorization).toBeUndefined();
    expect(verifyConfig.headers.Authorization).toBeUndefined();
  });
});
