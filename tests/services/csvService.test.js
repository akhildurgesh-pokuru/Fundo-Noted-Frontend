import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import apiClient from "../../src/utils/apiClient";
import { exportNotesCsv, importNotesCsv } from "../../src/services/csvService";

vi.mock("../../src/utils/apiClient", () => ({
  default: {
    post: vi.fn(),
    get: vi.fn()
  }
}));

describe("csvService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("imports CSV file via multipart FormData", async () => {
    const file = new File(["title,description\nA,B"], "notes.csv", {
      type: "text/csv"
    });
    const payload = { status: "COMPLETED", importedCount: 1 };
    apiClient.post.mockResolvedValue({ data: payload });

    const result = await importNotesCsv(file);

    expect(apiClient.post).toHaveBeenCalledTimes(1);
    const [url, formData, config] = apiClient.post.mock.calls[0];
    expect(url).toBe("/notes/import");
    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get("file")).toBe(file);
    expect(config).toEqual({ headers: { "Content-Type": undefined } });
    expect(result).toEqual(payload);
  });

  it("exports CSV by creating a temporary download link and revoking URL", async () => {
    apiClient.get.mockResolvedValue({ data: "title,description\nTest,Note" });
    const createObjectURL = vi.fn(() => "blob:mock-csv-url");
    const revokeObjectURL = vi.fn();
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    await exportNotesCsv();

    expect(apiClient.get).toHaveBeenCalledWith("/notes/export", {
      responseType: "blob"
    });
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1000);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock-csv-url");
  });
});
