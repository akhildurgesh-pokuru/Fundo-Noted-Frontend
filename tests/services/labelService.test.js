import { beforeEach, describe, expect, it, vi } from "vitest";
import apiClient from "../../src/utils/apiClient";
import {
  assignLabelToNote,
  createLabel,
  deleteLabel,
  getLabels,
  getNotesByLabel,
  removeLabelFromNote,
  renameLabel
} from "../../src/services/labelService";

vi.mock("../../src/utils/apiClient", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}));

describe("labelService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates, renames, and deletes labels", async () => {
    apiClient.post.mockResolvedValue({ data: { id: 1, name: "Work" } });
    expect(await createLabel("  Work  ")).toEqual({ id: 1, name: "Work" });
    expect(apiClient.post).toHaveBeenCalledWith("/labels", { name: "Work" });

    apiClient.put.mockResolvedValue({ data: { id: 1, name: "Personal" } });
    expect(await renameLabel(1, " Personal ")).toEqual({
      id: 1,
      name: "Personal"
    });
    expect(apiClient.put).toHaveBeenCalledWith("/labels/1", { name: "Personal" });

    apiClient.delete.mockResolvedValue({});
    await deleteLabel(1);
    expect(apiClient.delete).toHaveBeenCalledWith("/labels/1");
  });

  it("fetches labels and validates array response", async () => {
    apiClient.get.mockResolvedValue({ data: [{ id: 1, name: "Work" }] });
    expect(await getLabels()).toEqual([{ id: 1, name: "Work" }]);

    apiClient.get.mockResolvedValue({ data: { invalid: true } });
    await expect(getLabels()).rejects.toThrow("Unexpected labels response.");
  });

  it("fetches mapped notes by label and validates array response", async () => {
    apiClient.get.mockResolvedValue({
      data: [{ id: 10, title: "T", description: "D" }]
    });
    const notes = await getNotesByLabel(3);
    expect(apiClient.get).toHaveBeenCalledWith("/labels/3/notes");
    expect(notes[0]).toMatchObject({ id: 10, title: "T", content: "D" });

    apiClient.get.mockResolvedValue({ data: null });
    await expect(getNotesByLabel(3)).rejects.toThrow(
      "Unexpected label notes response."
    );
  });

  it("assigns and removes label on a note", async () => {
    apiClient.put.mockResolvedValue({});
    await assignLabelToNote(10, 3);
    expect(apiClient.put).toHaveBeenCalledWith("/notes/10/labels/3");

    apiClient.delete.mockResolvedValue({});
    await removeLabelFromNote(10, 3);
    expect(apiClient.delete).toHaveBeenCalledWith("/notes/10/labels/3");
  });
});
