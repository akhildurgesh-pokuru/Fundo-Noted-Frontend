import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ReminderForm from "../../src/components/ReminderForm";
import { setNoteReminder } from "../../src/services/reminderService";

vi.mock("../../src/services/reminderService", () => ({
  setNoteReminder: vi.fn()
}));

describe("ReminderForm", () => {
  const note = { id: 12, title: "Doctor Appointment" };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates past reminder date and submits valid future reminder", async () => {
    setNoteReminder.mockResolvedValue({});
    const onSuccess = vi.fn().mockResolvedValue(undefined);
    const onCancel = vi.fn();

    const { container } = render(
      <ReminderForm note={note} onSuccess={onSuccess} onCancel={onCancel} />
    );

    const input = screen.getByLabelText("Reminder Date and Time");
    const form = container.querySelector("form");

    fireEvent.submit(form);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please select a date and time."
    );

    fireEvent.change(input, { target: { value: "2020-01-01T10:00" } });
    fireEvent.submit(form);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Reminder time must be in the future."
    );

    fireEvent.change(input, { target: { value: "2099-06-15T10:30" } });
    fireEvent.submit(form);

    await waitFor(() => {
      expect(setNoteReminder).toHaveBeenCalledWith(12, expect.any(String));
      expect(onSuccess).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("renders Update Reminder mode when initialReminderAt is supplied", () => {
    render(
      <ReminderForm
        note={note}
        initialReminderAt="2099-06-15T10:30:00.000Z"
        onSuccess={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Update Reminder" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Update Reminder" })
    ).toBeInTheDocument();
  });
});
