import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, useTheme } from "..";
import { PALETTE } from "../hooks";
import type { Theme } from "../../../types/theme";

if (!("attributeStyleMap" in document.documentElement)) {
  Object.defineProperty(document.documentElement, "attributeStyleMap", {
    value: new Map(),
    configurable: true,
  });
}

const Consumer = () => {
  const { colors, mode } = useTheme();
  return <output data-testid="theme">{`${mode}:${colors.primary}`}</output>;
};

describe("ThemeProvider", () => {
  test("merges user palette overrides on top of the default palette", () => {
    const theme = {
      palette: {
        ...PALETTE,
        primary: { ...PALETTE.primary, 40: "#123456" },
      },
    };

    render(
      <ThemeProvider theme={theme}>
        <Consumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("theme")).toHaveTextContent("light:#123456");
  });

  test("supports partial palette overrides", () => {
    const theme: Theme = {
      palette: {
        primary: { 40: "#0E3B32" },
      },
    };

    render(
      <ThemeProvider theme={theme}>
        <Consumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("theme")).toHaveTextContent("light:#0E3B32");
  });

  test("exposes color roles as CSS custom properties", () => {
    const { container } = render(
      <ThemeProvider>
        <Consumer />
      </ThemeProvider>,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--color-primary")).toBe(PALETTE.primary[40]);
    expect(root.style.getPropertyValue("--color-surface")).toBe(PALETTE.neutral[99]);
    expect(root.style.getPropertyValue("--color-on-primary")).toBe(PALETTE.primary[100]);
  });
});
