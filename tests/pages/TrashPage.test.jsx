import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TrashPage from "../../src/pages/TrashPage";
import {
  getTrashedNotes,
  permanentlyDeleteNote,
  restoreNote
} from "../../src/services/noteOrganizationService";

vi.mock("../../src/services/noteOrganizationService", () => ({
  getTrashedNotes: vi.fn(),
  restoreNote: vi.fn(),
  permanentlyDeleteNote: vi.fn()
}));

describe("TrashPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads trashed notes and supports restore and permanent delete", async () => {
    getTrashedNotes
      .mockResolvedValueOnce([{ id: 4, title: "Deleted Note", content: "In trash" }])
      .mockResolvedValueOnce([{ id: 4, title: "Deleted Note", content: "In trash" }])
      .mockResolvedValueOnce([]);
    restoreNote.mockResolvedValue({});
    permanentlyDeleteNote.mockResolvedValue({});
    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(
      <MemoryRouter>
        <TrashPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Deleted Note")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Restore" }));
    await waitFor(() => expect(restoreNote).toHaveBeenCalledWith(4));

    fireEvent.click(screen.getByRole("button", { name: "Delete Forever" }));
    await waitFor(() => expect(permanentlyDeleteNote).toHaveBeenCalledWith(4));
    expect(await screen.findByText("No notes in Trash")).toBeInTheDocument();
  });
});
