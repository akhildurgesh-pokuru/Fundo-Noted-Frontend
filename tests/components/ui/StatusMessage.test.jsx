import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import StatusMessage from "../../../src/components/ui/StatusMessage";

describe("StatusMessage", () => {
  it("returns null when children are empty", () => {
    const { container } = render(<StatusMessage type="info">{""}</StatusMessage>);
    expect(container.firstChild).toBeNull();
  });

  it("renders error message with alert role and success message with status role", () => {
    const { rerender } = render(
      <StatusMessage type="error">Failed to save</StatusMessage>
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Failed to save");

    rerender(<StatusMessage type="success">Saved!</StatusMessage>);
    expect(screen.getByRole("status")).toHaveTextContent("Saved!");
  });
});
