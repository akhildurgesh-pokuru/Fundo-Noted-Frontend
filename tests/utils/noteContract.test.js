import { describe, expect, it } from "vitest";
import {
  NOTE_FIELDS,
  NOTE_PATHS,
  fromNoteResponse,
  toNoteRequest
} from "../../src/utils/noteContract";

describe("noteContract", () => {
  it("defines expected note paths and fields", () => {
    expect(NOTE_PATHS.list).toBe("/notes");
    expect(NOTE_PATHS.create).toBe("/notes");
    expect(NOTE_PATHS.update(42)).toBe("/notes/42");
    expect(NOTE_PATHS.remove(42)).toBe("/notes/42");
    expect(NOTE_FIELDS).toEqual({
      id: "id",
      title: "title",
      content: "description"
    });
  });

  it("converts form data to backend request format", () => {
    expect(toNoteRequest({ title: "Hello", content: "World" })).toEqual({
      title: "Hello",
      description: "World"
    });
  });

  it("converts backend response to frontend note model with defaults", () => {
    expect(
      fromNoteResponse({
        id: 1,
        title: "Note",
        description: "Body",
        pinned: true,
        archived: false,
        trashed: false,
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-01-02T00:00:00Z"
      })
    ).toEqual({
      id: 1,
      title: "Note",
      content: "Body",
      pinned: true,
      archived: false,
      trashed: false,
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-02T00:00:00Z"
    });

    expect(fromNoteResponse({ id: 2 })).toEqual({
      id: 2,
      title: "",
      content: "",
      pinned: false,
      archived: false,
      trashed: false,
      createdAt: null,
      updatedAt: null
    });
  });
});
