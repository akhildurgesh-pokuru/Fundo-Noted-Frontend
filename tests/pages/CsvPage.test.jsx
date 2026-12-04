import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CsvPage from "../../src/pages/CsvPage";
import { exportNotesCsv, importNotesCsv } from "../../src/services/csvService";

vi.mock("../../src/services/csvService", () => ({
  importNotesCsv: vi.fn(),
  exportNotesCsv: vi.fn()
}));

describe("CsvPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validates file extension, imports valid CSV, and exports notes", async () => {
    importNotesCsv.mockResolvedValue({
      status: "COMPLETED",
      readCount: 3,
      importedCount: 3,
      filteredCount: 0,
      jobId: 99
    });
    exportNotesCsv.mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <CsvPage />
      </MemoryRouter>
    );

    const fileInput = screen.getByLabelText("Choose CSV file");

    const invalidFile = new File(["hello"], "notes.txt", { type: "text/plain" });
    fireEvent.change(fileInput, { target: { files: [invalidFile] } });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please select a .csv file."
    );

    const validFile = new File(["title,description\nA,B"], "uc7-test-notes.csv", {
      type: "text/csv"
    });
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    expect(screen.getByText("Selected: uc7-test-notes.csv")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Import Notes" }));

    await waitFor(() => {
      expect(importNotesCsv).toHaveBeenCalledWith(validFile);
    });
    expect(
      await screen.findByText("CSV import completed successfully.")
    ).toBeInTheDocument();
    expect(screen.getByText("Job ID: 99")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Export Notes to CSV" }));
    await waitFor(() => expect(exportNotesCsv).toHaveBeenCalledTimes(1));
    expect(
      await screen.findByText("CSV export completed successfully.")
    ).toBeInTheDocument();
  });
});
