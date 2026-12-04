import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import EmptyState from "../../../src/components/ui/EmptyState";

describe("EmptyState", () => {
  it("renders default title without description when omitted", () => {
    render(<EmptyState />);
    expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  });

  it("renders custom title and description", () => {
    render(
      <EmptyState title="No notes" description="Create your first note." />
    );
    expect(screen.getByText("No notes")).toBeInTheDocument();
    expect(screen.getByText("Create your first note.")).toBeInTheDocument();
  });
});
