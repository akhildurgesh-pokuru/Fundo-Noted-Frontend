import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DashboardPage from "../../src/pages/DashboardPage";
import {
  createNote,
  getNotes,
  searchNotes
} from "../../src/services/noteService";
import {
  archiveNote,
  pinNote,
  trashNote
} from "../../src/services/noteOrganizationService";
import { logoutUser } from "../../src/services/authService";

const mockNavigate = vi.fn();

vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

vi.mock("../../src/services/noteService", () => ({
  getNotes: vi.fn(),
  createNote: vi.fn(),
  updateNote: vi.fn(),
  searchNotes: vi.fn()
}));

vi.mock("../../src/services/noteOrganizationService", () => ({
  pinNote: vi.fn(),
  unpinNote: vi.fn(),
  archiveNote: vi.fn(),
  trashNote: vi.fn()
}));

vi.mock("../../src/services/authService", () => ({
  logoutUser: vi.fn()
}));

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads active notes (pinned first), creates a note, searches, and logs out", async () => {
    getNotes
      .mockResolvedValueOnce([
        { id: 1, title: "Regular", content: "One", pinned: false, archived: false, trashed: false },
        { id: 2, title: "Important", content: "Two", pinned: true, archived: false, trashed: false },
        { id: 3, title: "Hidden", content: "Three", pinned: false, archived: true, trashed: false }
      ])
      .mockResolvedValueOnce([
        { id: 2, title: "Important", content: "Two", pinned: true, archived: false, trashed: false },
        { id: 4, title: "Created", content: "Body", pinned: false, archived: false, trashed: false }
      ]);
    createNote.mockResolvedValue({ id: 4 });
    searchNotes.mockResolvedValue([
      { id: 2, title: "Important", content: "Two", pinned: true, archived: false, trashed: false }
    ]);

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Important")).toBeInTheDocument();
    expect(screen.getByText("Regular")).toBeInTheDocument();
    expect(screen.queryByText("Hidden")).not.toBeInTheDocument();

    // Pinned note appears before unpinned note
    const headings = screen.getAllByRole("heading", { level: 3 });
    expect(headings[0]).toHaveTextContent("Important");

    // Create note
    fireEvent.change(screen.getByLabelText("Note title"), {
      target: { value: "Created" }
    });
    fireEvent.change(screen.getByLabelText("Note content"), {
      target: { value: "Body" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Add Note" }));

    await waitFor(() => {
      expect(createNote).toHaveBeenCalledWith({ title: "Created", content: "Body" });
    });
    expect(
      await screen.findByText("Note created successfully!")
    ).toBeInTheDocument();

    // Search notes
    fireEvent.change(screen.getByLabelText("Search notes"), {
      target: { value: "Important" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => {
      expect(searchNotes).toHaveBeenCalledWith("Important");
    });

    // Logout
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));
    expect(logoutUser).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith("/login", { replace: true });
  });

  it("handles pin, archive, and trash note actions", async () => {
    const sample = {
      id: 10,
      title: "Action Note",
      content: "Details",
      pinned: false,
      archived: false,
      trashed: false
    };
    getNotes.mockResolvedValue([sample]);
    pinNote.mockResolvedValue({});
    archiveNote.mockResolvedValue({});
    trashNote.mockResolvedValue({});
    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Action Note")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pin" }));
    await waitFor(() => expect(pinNote).toHaveBeenCalledWith(10));

    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    await waitFor(() => expect(archiveNote).toHaveBeenCalledWith(10));

    fireEvent.click(screen.getByRole("button", { name: "Trash" }));
    await waitFor(() => expect(trashNote).toHaveBeenCalledWith(10));
  });
});
