import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LoadingState from "../../../src/components/ui/LoadingState";

describe("LoadingState", () => {
  it("renders default loading message with status role", () => {
    render(<LoadingState />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("renders custom loading message", () => {
    render(<LoadingState message="Loading notes..." />);
    expect(screen.getByText("Loading notes...")).toBeInTheDocument();
  });
});
