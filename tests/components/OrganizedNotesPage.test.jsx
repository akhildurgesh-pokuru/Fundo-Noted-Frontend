import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OrganizedNotesPage from "../../src/components/OrganizedNotesPage";
import { removeToken } from "../../src/utils/token";

const mockNavigate = vi.fn();

vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

vi.mock("../../src/utils/token", () => ({
  removeToken: vi.fn()
}));

describe("OrganizedNotesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders loaded notes and executes action with confirmation", async () => {
    const loadNotes = vi
      .fn()
      .mockResolvedValueOnce([{ id: 1, title: "Old Note", content: "Text" }])
      .mockResolvedValueOnce([]);
    const runAction = vi.fn().mockResolvedValue({});
    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(
      <MemoryRouter>
        <OrganizedNotesPage
          title="Trash"
          loadNotes={loadNotes}
          actions={[{ label: "Delete Forever", run: runAction, confirm: true }]}
        />
      </MemoryRouter>
    );

    expect(await screen.findByText("Old Note")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete Forever" }));

    await waitFor(() => {
      expect(runAction).toHaveBeenCalledWith(1);
    });
    expect(
      await screen.findByText("Delete Forever completed successfully.")
    ).toBeInTheDocument();
    expect(screen.getByText("No notes in Trash")).toBeInTheDocument();
  });

  it("redirects to login on 401 error", async () => {
    const loadNotes = vi.fn().mockRejectedValue({ response: { status: 401 } });

    render(
      <MemoryRouter>
        <OrganizedNotesPage title="Archive" loadNotes={loadNotes} actions={[]} />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(removeToken).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith("/login", { replace: true });
    });
  });
});
