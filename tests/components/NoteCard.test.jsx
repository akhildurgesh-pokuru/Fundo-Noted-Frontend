import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import NoteCard from "../../src/components/NoteCard";

describe("NoteCard", () => {
  const baseNote = {
    id: 1,
    title: "Meeting Notes",
    content: "Short summary",
    pinned: false
  };

  it("renders note title, content, and triggers all action callbacks", () => {
    const callbacks = {
      onView: vi.fn(),
      onEdit: vi.fn(),
      onPin: vi.fn(),
      onArchive: vi.fn(),
      onTrash: vi.fn(),
      onReminder: vi.fn()
    };

    render(<NoteCard note={baseNote} {...callbacks} />);

    expect(screen.getByText("Meeting Notes")).toBeInTheDocument();
    expect(screen.getByText("Short summary")).toBeInTheDocument();
    expect(screen.queryByText("Pinned")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.click(screen.getByRole("button", { name: "Reminder" }));
    fireEvent.click(screen.getByRole("button", { name: "Pin" }));
    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    fireEvent.click(screen.getByRole("button", { name: "Trash" }));

    expect(callbacks.onView).toHaveBeenCalledWith(baseNote);
    expect(callbacks.onEdit).toHaveBeenCalledWith(baseNote);
    expect(callbacks.onReminder).toHaveBeenCalledWith(baseNote);
    expect(callbacks.onPin).toHaveBeenCalledWith(baseNote);
    expect(callbacks.onArchive).toHaveBeenCalledWith(baseNote);
    expect(callbacks.onTrash).toHaveBeenCalledWith(baseNote);
  });

  it("truncates long content, falls back to Untitled Note, and shows Unpin when pinned", () => {
    const longNote = {
      id: 2,
      title: "",
      content: "a".repeat(120),
      pinned: true
    };

    render(
      <NoteCard
        note={longNote}
        onView={vi.fn()}
        onEdit={vi.fn()}
        onPin={vi.fn()}
        onArchive={vi.fn()}
        onTrash={vi.fn()}
        onReminder={vi.fn()}
      />
    );

    expect(screen.getByText("Untitled Note")).toBeInTheDocument();
    expect(screen.getByText("Pinned")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Unpin" })).toBeInTheDocument();
    expect(screen.getByText(`${"a".repeat(100)}...`)).toBeInTheDocument();
  });
});
