import type { MouseEvent, ReactNode } from "react";
import type { DeepPartial } from "@aiszlab/relax/types";
import type { toColorRoles } from "../utils/color-role";

/**
 * @zh 主题配置，可只提供需要覆盖的调色板色阶，其余部分与默认主题合并
 * @en theme configuration; only the palette stops to override are required, the rest merge with the default theme
 */
export type Theme = {
  palette: DeepPartial<Palette>;
};

export type Mode = "light" | "dark";

/**
 * @author murukal
 *
 * @description
 * theme provider
 */
export interface Props {
  /**
   * @description
   * children
   */
  children: ReactNode;

  /**
   * @zh 默认主题模式，默认为 "light"
   * @en default theme mode, defaults to "light"
   */
  defaultMode?: Mode;

  /**
   * @zh 主题配置
   * @en theme configuration
   */
  theme?: Theme;
}

enum ColorProperty {
  Primary = "primary",
  Secondary = "secondary",
  Tertiary = "tertiary",
  Error = "error",
  Neutral = "neutral",
  NeutralVariant = "neutralVariant",
  Success = "success",
  Warning = "warning",
}

/**
 * @author murukal
 *
 * @description
 * palette
 */
export type Palette = Record<
  Exclude<ColorProperty, ColorProperty.Success | ColorProperty.Warning>,
  Record<0 | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 95 | 99 | 100, string>
> &
  Record<ColorProperty.Success | ColorProperty.Warning, Record<0 | 100, string>>;

/**
 * @zh 主题切换选项
 * @en theme toggle options
 */
export interface ToggleOptions {
  /**
   * @zh 动画持续时间（毫秒），默认 300
   * @en animation duration in milliseconds, defaults to 300
   */
  duration?: number;
}

/**
 * @author murukal
 *
 * @description
 * declaration for theme
 */
export interface ContextValue {
  /**
   * @description
   * colors
   */
  colors: ReturnType<typeof toColorRoles>;

  /**
   * @description
   * theme mode
   * in musae, use light or dark
   * @example light
   */
  mode: Mode;

  /**
   * @zh 切换主题模式，返回更新后的模式
   * @en toggle theme mode, returns the updated mode
   */
  toggle: (event?: MouseEvent, options?: ToggleOptions) => Mode;
}
