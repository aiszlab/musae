import React, { useMemo, type CSSProperties } from "react";
import type { Palette, Props, Theme } from "../../types/theme";
import { Context, PALETTE, useSwitchable } from "./hooks";
import { merge } from "@aiszlab/relax";

/**
 * @author murukal
 *
 * @description
 * theme provider
 * if user provider theme, we will merge it with presets theme
 */
const ThemeProvider = ({ theme: _theme, defaultMode, children }: Props) => {
  const theme = useMemo<{ palette: Palette }>(() => {
    if (!_theme?.palette) {
      return {
        palette: PALETTE,
      };
    }

    return merge({ palette: PALETTE }, _theme);
  }, [_theme]);

  const { mode, toggle, colors } = useSwitchable({ theme, defaultMode });

  /**
   * expose color roles as css custom properties for custom styles
   */
  const cssVariables = useMemo(() => {
    const variables: Record<string, string> = {};

    Object.entries(colors).forEach(([role, color]) => {
      variables[`--color-${role}`] = color;
    });

    return variables as CSSProperties;
  }, [colors]);

  return (
    <Context.Provider value={{ colors, mode, toggle }}>
      <div style={{ display: "contents", ...cssVariables }}>{children}</div>
    </Context.Provider>
  );
};

export default ThemeProvider;
