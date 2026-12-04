import { beforeEach, describe, expect, it } from "vitest";
import { getToken, removeToken, saveToken } from "../../src/utils/token";

describe("token utils", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("saves, reads, and removes the access token", () => {
    expect(getToken()).toBeNull();

    saveToken("sample-jwt-token");
    expect(getToken()).toBe("sample-jwt-token");

    removeToken();
    expect(getToken()).toBeNull();
  });
});
