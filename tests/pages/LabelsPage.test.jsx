import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LabelsPage from "../../src/pages/LabelsPage";
import { getNotes } from "../../src/services/noteService";
import {
  assignLabelToNote,
  createLabel,
  deleteLabel,
  getLabels,
  getNotesByLabel,
  removeLabelFromNote,
  renameLabel
} from "../../src/services/labelService";

vi.mock("../../src/services/noteService", () => ({
  getNotes: vi.fn()
}));

vi.mock("../../src/services/labelService", () => ({
  createLabel: vi.fn(),
  getLabels: vi.fn(),
  renameLabel: vi.fn(),
  deleteLabel: vi.fn(),
  getNotesByLabel: vi.fn(),
  assignLabelToNote: vi.fn(),
  removeLabelFromNote: vi.fn()
}));

describe("LabelsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads labels, creates, selects, assigns, renames, and deletes labels", async () => {
    getLabels
      .mockResolvedValueOnce([{ id: 1, name: "Work" }])
      .mockResolvedValueOnce([
        { id: 1, name: "Work" },
        { id: 2, name: "Personal" }
      ])
      .mockResolvedValueOnce([
        { id: 1, name: "Work" },
        { id: 2, name: "Home" }
      ])
      .mockResolvedValueOnce([{ id: 1, name: "Work" }]);

    getNotes.mockResolvedValue([
      { id: 100, title: "Groceries", content: "Milk", archived: false, trashed: false }
    ]);
    createLabel.mockResolvedValue({ id: 2, name: "Personal" });
    getNotesByLabel.mockResolvedValue([]);
    assignLabelToNote.mockResolvedValue(undefined);
    renameLabel.mockResolvedValue({ id: 2, name: "Home" });
    deleteLabel.mockResolvedValue(undefined);
    removeLabelFromNote.mockResolvedValue(undefined);
    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(
      <MemoryRouter>
        <LabelsPage />
      </MemoryRouter>
    );

    expect(await screen.findByRole("button", { name: "Work" })).toBeInTheDocument();

    // Create label
    fireEvent.change(screen.getByLabelText("New label name"), {
      target: { value: "Personal" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Add Label" }));

    await waitFor(() => expect(createLabel).toHaveBeenCalledWith("Personal"));
    expect(
      await screen.findByText("Label created successfully.")
    ).toBeInTheDocument();

    // Assign note to selected label
    fireEvent.change(screen.getByLabelText("Select note"), {
      target: { value: "100" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Assign Label" }));
    await waitFor(() => expect(assignLabelToNote).toHaveBeenCalledWith("100", 2));

    // Rename label
    const renameButtons = screen.getAllByRole("button", { name: "Rename" });
    fireEvent.click(renameButtons[1]);
    fireEvent.change(screen.getByLabelText("Rename label"), {
      target: { value: "Home" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(renameLabel).toHaveBeenCalledWith(2, "Home"));

    // Delete label
    const deleteButtons = screen.getAllByRole("button", { name: "Delete" });
    fireEvent.click(deleteButtons[1]);
    await waitFor(() => expect(deleteLabel).toHaveBeenCalledWith(2));
  });
});
