import { describe, expect, it } from "vitest";
import {
  NOTE_ACTIONS,
  NOTE_LIST_PATHS
} from "../../src/utils/noteOrganizationContract";

describe("noteOrganizationContract", () => {
  it("builds expected method and path for every note action", () => {
    expect(NOTE_ACTIONS.pin.method).toBe("PATCH");
    expect(NOTE_ACTIONS.pin.path(7)).toBe("/notes/7/pin");

    expect(NOTE_ACTIONS.unpin.method).toBe("PATCH");
    expect(NOTE_ACTIONS.unpin.path(7)).toBe("/notes/7/unpin");

    expect(NOTE_ACTIONS.archive.method).toBe("PATCH");
    expect(NOTE_ACTIONS.archive.path(7)).toBe("/notes/7/archive");

    expect(NOTE_ACTIONS.unarchive.method).toBe("PATCH");
    expect(NOTE_ACTIONS.unarchive.path(7)).toBe("/notes/7/unarchive");

    expect(NOTE_ACTIONS.trash.method).toBe("PATCH");
    expect(NOTE_ACTIONS.trash.path(7)).toBe("/notes/7/trash");

    expect(NOTE_ACTIONS.restore.method).toBe("PATCH");
    expect(NOTE_ACTIONS.restore.path(7)).toBe("/notes/7/restore");

    expect(NOTE_ACTIONS.deleteForever.method).toBe("DELETE");
    expect(NOTE_ACTIONS.deleteForever.path(7)).toBe("/notes/7/permanent");
  });

  it("defines expected list paths for archived and trashed notes", () => {
    expect(NOTE_LIST_PATHS).toEqual({
      archived: "/notes/archived",
      trashed: "/notes/trash"
    });
  });
});
