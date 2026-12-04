import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RemindersPage from "../../src/pages/RemindersPage";
import {
  getUpcomingReminders,
  removeNoteReminder
} from "../../src/services/reminderService";

vi.mock("../../src/services/reminderService", () => ({
  getUpcomingReminders: vi.fn(),
  removeNoteReminder: vi.fn(),
  setNoteReminder: vi.fn()
}));

describe("RemindersPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads reminders sorted by time and removes a reminder", async () => {
    getUpcomingReminders
      .mockResolvedValueOnce([
        {
          noteId: 2,
          title: "Later",
          description: "Second",
          reminderAt: "2099-05-02T10:00:00Z"
        },
        {
          noteId: 1,
          title: "Sooner",
          description: "First",
          reminderAt: "2099-05-01T10:00:00Z"
        }
      ])
      .mockResolvedValueOnce([]);
    removeNoteReminder.mockResolvedValue(undefined);
    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(
      <MemoryRouter>
        <RemindersPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Sooner")).toBeInTheDocument();
    const headings = screen.getAllByRole("heading", { level: 3 });
    expect(headings[0]).toHaveTextContent("Sooner");
    expect(headings[1]).toHaveTextContent("Later");

    const removeButtons = screen.getAllByRole("button", { name: "Remove Reminder" });
    fireEvent.click(removeButtons[0]);

    await waitFor(() => expect(removeNoteReminder).toHaveBeenCalledWith(1));
    expect(
      await screen.findByText("No upcoming reminders")
    ).toBeInTheDocument();
  });
});
