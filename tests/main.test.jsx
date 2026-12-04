import { describe, expect, it, vi } from "vitest";

const mockRender = vi.fn();
const mockCreateRoot = vi.fn(() => ({ render: mockRender }));

vi.mock("react-dom/client", () => ({
  createRoot: mockCreateRoot
}));

vi.mock("../src/App.jsx", () => ({
  default: function MockApp() {
    return null;
  }
}));

describe("main entry", () => {
  it("mounts App into the #root element", async () => {
    document.body.innerHTML = '<div id="root"></div>';
    const rootEl = document.getElementById("root");

    await import("../src/main.jsx");

    expect(mockCreateRoot).toHaveBeenCalledWith(rootEl);
    expect(mockRender).toHaveBeenCalledTimes(1);
  });
});
