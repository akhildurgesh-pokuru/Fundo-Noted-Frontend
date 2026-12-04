import { beforeEach, describe, expect, it, vi } from "vitest";
import apiClient from "../../src/utils/apiClient";
import {
  getUpcomingReminders,
  removeNoteReminder,
  setNoteReminder
} from "../../src/services/reminderService";

vi.mock("../../src/utils/apiClient", () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}));

describe("reminderService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sets a reminder on a note", async () => {
    const reminder = { noteId: 4, reminderAt: "2027-01-01T10:00:00Z" };
    apiClient.put.mockResolvedValue({ data: reminder });

    const result = await setNoteReminder(4, "2027-01-01T10:00:00Z");

    expect(apiClient.put).toHaveBeenCalledWith("/notes/4/reminder", {
      reminderAt: "2027-01-01T10:00:00Z"
    });
    expect(result).toEqual(reminder);
  });

  it("retrieves upcoming reminders and validates array response", async () => {
    const list = [{ noteId: 4, title: "Call" }];
    apiClient.get.mockResolvedValue({ data: list });

    expect(await getUpcomingReminders()).toEqual(list);
    expect(apiClient.get).toHaveBeenCalledWith("/notes/reminders");

    apiClient.get.mockResolvedValue({ data: {} });
    await expect(getUpcomingReminders()).rejects.toThrow(
      "Unexpected reminders response from backend."
    );
  });

  it("removes a reminder from a note", async () => {
    apiClient.delete.mockResolvedValue({});
    await removeNoteReminder(4);
    expect(apiClient.delete).toHaveBeenCalledWith("/notes/4/reminder");
  });
});
