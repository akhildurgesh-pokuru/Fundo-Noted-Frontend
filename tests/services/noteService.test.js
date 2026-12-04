import { beforeEach, describe, expect, it, vi } from "vitest";
import apiClient from "../../src/utils/apiClient";
import {
  createNote,
  deleteNote,
  getNotes,
  searchNotes,
  updateNote
} from "../../src/services/noteService";

vi.mock("../../src/utils/apiClient", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}));

describe("noteService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches and maps notes list", async () => {
    apiClient.get.mockResolvedValue({
      data: [{ id: 1, title: "T", description: "Desc", pinned: true }]
    });

    const notes = await getNotes();
    expect(apiClient.get).toHaveBeenCalledWith("/notes");
    expect(notes[0]).toMatchObject({
      id: 1,
      title: "T",
      content: "Desc",
      pinned: true
    });
  });

  it("throws if getNotes receives non-array response", async () => {
    apiClient.get.mockResolvedValue({ data: "bad" });
    await expect(getNotes()).rejects.toThrow("Unexpected notes response");
  });

  it("creates, updates, and deletes notes", async () => {
    apiClient.post.mockResolvedValue({ data: { id: 9 } });
    expect(await createNote({ title: "New", content: "Body" })).toEqual({ id: 9 });
    expect(apiClient.post).toHaveBeenCalledWith("/notes", {
      title: "New",
      description: "Body"
    });

    apiClient.put.mockResolvedValue({ data: { id: 9, title: "Ed" } });
    expect(await updateNote(9, { title: "Ed", content: "Body2" })).toEqual({
      id: 9,
      title: "Ed"
    });
    expect(apiClient.put).toHaveBeenCalledWith("/notes/9", {
      title: "Ed",
      description: "Body2"
    });

    apiClient.delete.mockResolvedValue({ data: { deleted: true } });
    expect(await deleteNote(9)).toEqual({ deleted: true });
    expect(apiClient.delete).toHaveBeenCalledWith("/notes/9");
  });

  it("searches notes by keyword and validates response", async () => {
    apiClient.get.mockResolvedValue({
      data: [{ id: 3, title: "Match", description: "Hit" }]
    });

    const results = await searchNotes("Match");
    expect(apiClient.get).toHaveBeenCalledWith("/notes/search", {
      params: { keyword: "Match" }
    });
    expect(results[0]).toMatchObject({ id: 3, title: "Match", content: "Hit" });

    apiClient.get.mockResolvedValue({ data: null });
    await expect(searchNotes("x")).rejects.toThrow(
      "Unexpected search response from backend."
    );
  });
});
