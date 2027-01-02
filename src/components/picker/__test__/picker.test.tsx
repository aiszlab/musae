/** @jest-environment jsdom */
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import type { RefObject } from "react";
import type { VirtualElement } from "@floating-ui/dom";
import Picker from "../picker";
import { breakpoints } from "../../theme/tokens.stylex";

const virtualTrigger: VirtualElement = {
  getBoundingClientRect: () => ({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 100,
    bottom: 24,
    width: 100,
    height: 24,
    toJSON: () => ({}),
  }),
  contextElement: document.body,
};

const attachTrigger = (triggerRef: RefObject<VirtualElement | null>) => {
  if (!triggerRef.current) triggerRef.current = virtualTrigger;
};

const originalMatchMedia = globalThis.matchMedia;

const setCompactViewport = (compact: boolean) => {
  Object.defineProperty(globalThis, "matchMedia", {
    writable: true,
    configurable: true,
    value: jest.fn((query: string) => ({
      matches: compact && query === breakpoints.compact,
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    })),
  });
};

const restoreMatchMedia = () => {
  Object.defineProperty(globalThis, "matchMedia", {
    writable: true,
    configurable: true,
    value: originalMatchMedia,
  });
};

const waitForSheetVisible = async () => {
  let sheet: HTMLElement | null = null;
  await waitFor(() => {
    sheet = document.querySelector<HTMLElement>(".musae-bottom-sheet");
    expect(sheet).toBeInTheDocument();
    expect(sheet).toHaveStyle({ display: "block" });
  });
  return sheet!;
};

afterEach(() => {
  restoreMatchMedia();
});

describe("Picker", () => {
  it("renders pickable content inside a bottom sheet on compact viewports", async () => {
    setCompactViewport(true);
    let openState = false;

    render(
      <Picker
        pickable={({ close }) => {
          return (
            <div>
              <span>Sheet content</span>
              <button onClick={close}>Close from content</button>
            </div>
          );
        }}
      >
        {({ toggle, triggerRef, isOpen }) => {
          attachTrigger(triggerRef);
          openState = isOpen;
          return <button onClick={toggle}>trigger</button>;
        }}
      </Picker>,
    );

    fireEvent.click(screen.getByText("trigger"));
    const sheet = await waitForSheetVisible();

    expect(openState).toBe(true);
    expect(sheet).toHaveTextContent("Sheet content");
    expect(document.querySelector(".musae-dropdown")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Close from content"));
    await waitFor(() => {
      expect(sheet).toHaveStyle({ display: "none" });
    });
    expect(openState).toBe(false);
  });

  it("renders a static pickable node inside the sheet on compact viewports", async () => {
    setCompactViewport(true);

    render(
      <Picker pickable={<div>Static content</div>}>
        {({ toggle, triggerRef }) => {
          attachTrigger(triggerRef);
          return <button onClick={toggle}>trigger</button>;
        }}
      </Picker>,
    );

    fireEvent.click(screen.getByText("trigger"));
    const sheet = await waitForSheetVisible();

    expect(sheet).toHaveTextContent("Static content");
  });

  it("renders the dropdown on desktop viewports", async () => {
    setCompactViewport(false);

    render(
      <Picker pickable={<div>Dropdown content</div>}>
        {({ toggle, triggerRef }) => {
          attachTrigger(triggerRef);
          return <button onClick={toggle}>trigger</button>;
        }}
      </Picker>,
    );

    fireEvent.click(screen.getByText("trigger"));

    await waitFor(() => {
      expect(document.querySelector(".musae-dropdown")).toHaveStyle({ display: "flex" });
    });
    expect(screen.getByText("Dropdown content")).toBeInTheDocument();
    expect(document.querySelector(".musae-bottom-sheet")).not.toBeInTheDocument();
  });

  it("switches presentation while open and preserves the open state across breakpoints", async () => {
    let compact = true;
    const listeners = new Map<string, Set<(event: MediaQueryListEvent) => void>>();
    Object.defineProperty(globalThis, "matchMedia", {
      writable: true,
      configurable: true,
      value: jest.fn((query: string) => {
        const set = listeners.get(query) ?? new Set<(event: MediaQueryListEvent) => void>();
        listeners.set(query, set);

        return {
          get matches() {
            return compact && query === breakpoints.compact;
          },
          media: query,
          addEventListener: jest.fn(
            (_type: string, listener: (event: MediaQueryListEvent) => void) => set.add(listener),
          ),
          removeEventListener: jest.fn(
            (_type: string, listener: (event: MediaQueryListEvent) => void) => set.delete(listener),
          ),
        };
      }),
    });
    render(
      <Picker pickable={<div>Content</div>}>
        {({ toggle, triggerRef }) => {
          attachTrigger(triggerRef);
          return <button onClick={toggle}>trigger</button>;
        }}
      </Picker>,
    );

    fireEvent.click(screen.getByText("trigger"));
    await waitForSheetVisible();

    act(() => {
      compact = false;
      listeners.forEach((set, query) => {
        const event = {
          matches: compact && query === breakpoints.compact,
          media: query,
        } as MediaQueryListEvent;
        set.forEach((listener) => listener(event));
      });
    });

    await waitFor(() => {
      expect(document.querySelector(".musae-dropdown")).toHaveStyle({ display: "flex" });
    });
    expect(document.querySelector(".musae-bottom-sheet")).not.toBeInTheDocument();
  });

  it("toggles closed when the trigger is clicked while open", async () => {
    setCompactViewport(false);
    let openState = false;

    render(
      <Picker pickable={<div>Content</div>}>
        {({ toggle, triggerRef, isOpen }) => {
          attachTrigger(triggerRef);
          openState = isOpen;
          return <button onClick={toggle}>trigger</button>;
        }}
      </Picker>,
    );

    fireEvent.click(screen.getByText("trigger"));
    await waitFor(() => {
      expect(document.querySelector(".musae-dropdown")).toHaveStyle({ display: "flex" });
    });
    expect(openState).toBe(true);

    fireEvent.click(screen.getByText("trigger"));
    await waitFor(() => {
      expect(document.querySelector(".musae-dropdown")).toHaveStyle({ display: "none" });
    });
    expect(openState).toBe(false);
  });

  it("creates triggerRef internally and passes it through render props", () => {
    setCompactViewport(false);
    let receivedRef: RefObject<VirtualElement | null> | null = null;

    render(
      <Picker pickable={<div>Content</div>}>
        {({ triggerRef }) => {
          receivedRef = triggerRef;
          return <button>trigger</button>;
        }}
      </Picker>,
    );

    expect(receivedRef).not.toBeNull();
    expect(typeof receivedRef).toBe("object");
  });
});
