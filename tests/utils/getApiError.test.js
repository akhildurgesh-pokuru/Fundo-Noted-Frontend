import { describe, expect, it } from "vitest";
import { getApiError } from "../../src/utils/getApiError";

describe("getApiError", () => {
  it("returns string response body when non-empty", () => {
    expect(
      getApiError({ response: { data: "Custom error text" } }, "Fallback")
    ).toBe("Custom error text");
  });

  it("returns response message property when present", () => {
    expect(
      getApiError({ response: { data: { message: "Invalid payload" } } }, "Fallback")
    ).toBe("Invalid payload");
  });

  it("returns specific messages for 401 and 400 status codes", () => {
    expect(
      getApiError({ response: { status: 401, data: {} } }, "Fallback")
    ).toBe("Your session may have expired or your request was rejected.");

    expect(
      getApiError({ response: { status: 400, data: {} } }, "Fallback")
    ).toBe("The backend rejected the request. Check the submitted fields.");
  });

  it("returns connection message when response is missing and fallback otherwise", () => {
    expect(getApiError({}, "Fallback")).toBe("Unable to connect to the server.");
    expect(
      getApiError({ response: { status: 500, data: {} } }, "Something went wrong")
    ).toBe("Something went wrong");
  });
});
