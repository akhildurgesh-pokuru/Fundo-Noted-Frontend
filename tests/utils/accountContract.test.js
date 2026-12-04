import { describe, expect, it } from "vitest";
import { ACCOUNT_FIELDS, ACCOUNT_PATHS } from "../../src/utils/accountContract";

describe("accountContract", () => {
  it("defines expected account endpoint paths", () => {
    expect(ACCOUNT_PATHS).toEqual({
      profile: "/users/me",
      verifyEmail: "/users/verify-email",
      resendVerification: "/users/resend-verification",
      forgotPassword: "/users/forgot-password",
      resetPassword: "/users/reset-password"
    });
  });

  it("defines expected account field mappings", () => {
    expect(ACCOUNT_FIELDS).toEqual({
      updateProfile: {
        firstName: "firstName",
        lastName: "lastName"
      },
      resendVerification: {
        email: "email"
      },
      forgotPassword: {
        email: "email"
      },
      resetPassword: {
        token: "token",
        password: "newPassword"
      },
      verifyEmailTokenParam: "token"
    });
  });
});
