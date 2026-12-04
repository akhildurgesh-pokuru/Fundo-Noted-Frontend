import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import NoteForm from "../../src/components/NoteForm";

describe("NoteForm", () => {
  it("validates empty submission and saves new note then resets fields", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);

    render(<NoteForm onSave={onSave} />);

    fireEvent.click(screen.getByRole("button", { name: "Add Note" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter a title or some note content."
    );
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Note title"), {
      target: { value: "  Title  " }
    });
    fireEvent.change(screen.getByLabelText("Note content"), {
      target: { value: "  Body  " }
    });
    fireEvent.click(screen.getByRole("button", { name: "Add Note" }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({ title: "Title", content: "Body" });
    });
    expect(screen.getByLabelText("Note title")).toHaveValue("");
    expect(screen.getByLabelText("Note content")).toHaveValue("");
  });

  it("populates initialNote in edit mode, handles cancel, and displays save errors", async () => {
    const onSave = vi.fn().mockRejectedValue(new Error("Save failed"));
    const onCancel = vi.fn();

    render(
      <NoteForm
        initialNote={{ title: "Old", content: "Text" }}
        onSave={onSave}
        onCancel={onCancel}
      />
    );

    expect(screen.getByLabelText("Note title")).toHaveValue("Old");
    expect(screen.getByLabelText("Note content")).toHaveValue("Text");

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Update Note" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Save failed");
  });
});
