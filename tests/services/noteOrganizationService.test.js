import { beforeEach, describe, expect, it, vi } from "vitest";
import apiClient from "../../src/utils/apiClient";
import {
  archiveNote,
  getArchivedNotes,
  getTrashedNotes,
  permanentlyDeleteNote,
  pinNote,
  restoreNote,
  trashNote,
  unarchiveNote,
  unpinNote
} from "../../src/services/noteOrganizationService";

vi.mock("../../src/utils/apiClient", () => ({
  default: {
    request: vi.fn(),
    get: vi.fn()
  }
}));

describe("noteOrganizationService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("dispatches organization actions to expected endpoints", async () => {
    apiClient.request.mockResolvedValue({ data: { ok: true } });

    await pinNote(5);
    expect(apiClient.request).toHaveBeenLastCalledWith({
      method: "PATCH",
      url: "/notes/5/pin"
    });

    await unpinNote(5);
    expect(apiClient.request).toHaveBeenLastCalledWith({
      method: "PATCH",
      url: "/notes/5/unpin"
    });

    await archiveNote(5);
    expect(apiClient.request).toHaveBeenLastCalledWith({
      method: "PATCH",
      url: "/notes/5/archive"
    });

    await unarchiveNote(5);
    expect(apiClient.request).toHaveBeenLastCalledWith({
      method: "PATCH",
      url: "/notes/5/unarchive"
    });

    await trashNote(5);
    expect(apiClient.request).toHaveBeenLastCalledWith({
      method: "PATCH",
      url: "/notes/5/trash"
    });

    await restoreNote(5);
    expect(apiClient.request).toHaveBeenLastCalledWith({
      method: "PATCH",
      url: "/notes/5/restore"
    });

    await permanentlyDeleteNote(5);
    expect(apiClient.request).toHaveBeenLastCalledWith({
      method: "DELETE",
      url: "/notes/5/permanent"
    });
  });

  it("fetches and maps archived and trashed notes", async () => {
    apiClient.get.mockResolvedValue({
      data: [{ id: 1, title: "Archived", description: "Body", archived: true }]
    });

    const archived = await getArchivedNotes();
    expect(apiClient.get).toHaveBeenCalledWith("/notes/archived");
    expect(archived[0]).toMatchObject({
      id: 1,
      title: "Archived",
      content: "Body",
      archived: true
    });

    apiClient.get.mockResolvedValue({
      data: [{ id: 2, title: "Trashed", description: "Gone", trashed: true }]
    });
    const trashed = await getTrashedNotes();
    expect(apiClient.get).toHaveBeenCalledWith("/notes/trash");
    expect(trashed[0]).toMatchObject({
      id: 2,
      title: "Trashed",
      content: "Gone",
      trashed: true
    });
  });

  it("throws when list endpoint returns non-array data", async () => {
    apiClient.get.mockResolvedValue({ data: {} });
    await expect(getArchivedNotes()).rejects.toThrow(
      "Unexpected archived notes response. Expected an array."
    );
  });
});
