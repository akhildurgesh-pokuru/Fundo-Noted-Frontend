import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ArchivePage from "../../src/pages/ArchivePage";
import {
  getArchivedNotes,
  unarchiveNote
} from "../../src/services/noteOrganizationService";

vi.mock("../../src/services/noteOrganizationService", () => ({
  getArchivedNotes: vi.fn(),
  unarchiveNote: vi.fn()
}));

describe("ArchivePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads archived notes and supports unarchiving", async () => {
    getArchivedNotes
      .mockResolvedValueOnce([{ id: 10, title: "Stored Note", content: "Archived body" }])
      .mockResolvedValueOnce([]);
    unarchiveNote.mockResolvedValue({});

    render(
      <MemoryRouter>
        <ArchivePage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Stored Note")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Unarchive" }));

    await waitFor(() => {
      expect(unarchiveNote).toHaveBeenCalledWith(10);
    });
    expect(await screen.findByText("No notes in Archive")).toBeInTheDocument();
  });
});
