/** @jest-environment jsdom */
import "@testing-library/jest-dom";
import { render } from "@testing-library/react";
import React from "react";
import Portal from "../portal";

const mockScrollableDocument = () => {
  Object.defineProperty(document.body, "scrollHeight", { configurable: true, value: 2000 });
  Object.defineProperty(document.body, "offsetWidth", { configurable: true, value: 990 });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 800 });
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1000 });
};

beforeEach(() => {
  mockScrollableDocument();
  document.body.removeAttribute("style");
});

describe("Portal scroll lock", () => {
  it("locks body while a modal portal is open and restores on close", () => {
    const { rerender } = render(
      <Portal open modal>
        <span>content</span>
      </Portal>,
    );
    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <Portal open={false} modal>
        <span>content</span>
      </Portal>,
    );
    expect(document.body.style.overflow).toBe("");
  });

  it("keeps the lock when a nested modal portal closes", () => {
    const { rerender } = render(
      <>
        <Portal open modal>
          <span>outer</span>
        </Portal>
        <Portal open modal>
          <span>inner</span>
        </Portal>
      </>,
    );
    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <>
        <Portal open modal>
          <span>outer</span>
        </Portal>
        <Portal open={false} modal>
          <span>inner</span>
        </Portal>
      </>,
    );
    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <>
        <Portal open={false} modal>
          <span>outer</span>
        </Portal>
        <Portal open={false} modal>
          <span>inner</span>
        </Portal>
      </>,
    );
    expect(document.body.style.overflow).toBe("");
  });

  it("does not unlock an existing lock when mounting a closed modal portal", () => {
    const { rerender } = render(
      <Portal open modal>
        <span>outer</span>
      </Portal>,
    );
    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <>
        <Portal open modal>
          <span>outer</span>
        </Portal>
        <Portal open={false} modal>
          <span>closed</span>
        </Portal>
      </>,
    );
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("does not lock for non-modal portals", () => {
    render(
      <Portal open>
        <span>content</span>
      </Portal>,
    );
    expect(document.body.style.overflow).toBe("");
  });
});
