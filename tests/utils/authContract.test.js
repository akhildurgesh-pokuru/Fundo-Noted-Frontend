import { describe, expect, it } from "vitest";
import {
  AUTH_PATHS,
  LOGIN_FIELDS,
  REGISTER_FIELDS,
  getLoginToken
} from "../../src/utils/authContract";

describe("authContract", () => {
  it("defines expected auth paths and field names", () => {
    expect(AUTH_PATHS).toEqual({
      register: "/users/register",
      login: "/users/login"
    });
    expect(REGISTER_FIELDS).toEqual({
      firstName: "firstName",
      lastName: "lastName",
      email: "email",
      password: "password"
    });
    expect(LOGIN_FIELDS).toEqual({
      email: "email",
      password: "password"
    });
  });

  it("extracts token from login response data or returns null", () => {
    expect(getLoginToken({ token: "abc.def.ghi" })).toBe("abc.def.ghi");
    expect(getLoginToken({})).toBeNull();
    expect(getLoginToken(null)).toBeNull();
  });
});
