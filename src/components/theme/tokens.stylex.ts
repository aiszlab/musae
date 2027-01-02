import { ValueOf } from "@aiszlab/relax/types";
import { defineVars } from "@stylexjs/stylex";

type ElevationToken =
  "none" | "0" | "1" | "2" | "3" | "4" | "xsmall" | "small" | "medium" | "large" | "xlarge";

/**
 * @description
 * M3 规范的 elevation token:
 * - 0: 无阴影
 * - 1-4: M3 elevation level 1-4
 * - xsmall/small/medium/large/xlarge: 旧版通用 token,保留以兼容
 */
export const elevations = defineVars<Record<ElevationToken, string>>({
  none: "none",
  "0": "none",
  "1": "0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 1px 3px 1px rgba(0, 0, 0, 0.15)",
  "2": "0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 2px 6px 2px rgba(0, 0, 0, 0.15)",
  "3": "0px 1px 3px 0px rgba(0, 0, 0, 0.3), 0px 4px 8px 3px rgba(0, 0, 0, 0.15)",
  "4": "0px 2px 3px 0px rgba(0, 0, 0, 0.3), 0px 6px 10px 4px rgba(0, 0, 0, 0.15)",
  xsmall:
    "rgba(0, 0, 0, 0.2) 0px 2px 1px -1px, rgba(0, 0, 0, 0.14) 0px 1px 1px 0px, rgba(0, 0, 0, 0.12) 0px 1px 3px 0px",
  small:
    "rgba(0, 0, 0, 0.2) 0px 3px 3px -2px, rgba(0, 0, 0, 0.14) 0px 3px 4px 0px, rgba(0, 0, 0, 0.12) 0px 1px 8px 0px",
  medium:
    "rgba(0, 0, 0, 0.2) 0px 3px 5px -1px, rgba(0, 0, 0, 0.14) 0px 6px 10px 0px, rgba(0, 0, 0, 0.12) 0px 1px 18px 0px",
  large:
    "rgba(0, 0, 0, 0.2) 0px 5px 5px -3px, rgba(0, 0, 0, 0.14) 0px 8px 10px 1px, rgba(0, 0, 0, 0.12) 0px 3px 14px 2px",
  xlarge:
    "rgba(0, 0, 0, 0.2) 0px 7px 8px -4px, rgba(0, 0, 0, 0.14) 0px 12px 17px 2px, rgba(0, 0, 0, 0.12) 0px 5px 22px 4px",
});

/**
 * @description
 * spacing
 */
export const spacing = defineVars({
  none: "0px",
  smallest: "1px",
  xxxxxxsmall: "2px",
  xxxxxsmall: "4px",
  xxxsmall: "6px",
  xxsmall: "8px",
  xsmall: "10px",
  small: "11px",
  medium: "12px",
  large: "16px",
  xlarge: "20px",
  xxxlarge: "24px",
  xxxxxlarge: "30px",
  xxxxxxlarge: "32px",
  xxxxxxxlarge: "36px",
  xxxxxxxxlarge: "48px",
  xxxxxxxxxxlarge: "64px",
  auto: "auto",
});

/**
 * @description sizes
 */
export const sizes = defineVars({
  none: "0px",
  smallest: "1px",
  xxxxxxxxxxsmall: "2px",
  xxxxxxxxxsmall: "4px",
  xxxxxxxxsmall: "6px",
  xxxxxxxsmall: "8px",
  xxxxxxsmall: "10px",
  xxxxxsmall: "12px",
  xxxxsmall: "16px",
  xxxsmall: "18px",
  xxsmall: "20px",
  xsmall: "24px",
  small: "28px",
  medium: "32px",
  large: "36px",
  xlarge: "40px",
  xxlarge: "44px",
  xxxlarge: "48px",
  xxxxlarge: "56px",
  xxxxxlarge: "64px",
  xxxxxxlarge: "88px",
  xxxxxxxlarge: "96px",
  xxxxxxxxlarge: "120px",
  xxxxxxxxxlarge: "136px",
  xxxxxxxxxxlarge: "190px",
  xxxxxxxxxxxlarge: "300px",
  infinity: `calc(${Infinity} * 1px)`,
  full: "100%",
  half: "50%",
  auto: "auto",
  fr: "1fr",
  fit: "fit-content",
});

/**
 * @description
 * tracking
 */
export const tracking = defineVars({
  none: "0px",
  xsmall: "0.1px",
  small: "0.15px",
  medium: "0.25px",
  large: "0.4px",
  xlarge: "0.5px",
});

/**
 * @description
 * positions
 * in musae, we have many zIndex request
 * like dialog, we need it be toper than other content
 */
export const positions = defineVars({
  background: "-1",
  min: "1",
  header: "50",
  popper: "60",
  fab: "990",
  dialog: "1080",
  drawer: "1080",
  tour: "1080",
  overlay: "1080",
  image: "1090",
  notification: "1200",
  max: "9999",
});

/**
 * @description
 * opacity
 */
export const OPACITY = {
  thin: 0.08,
  medium: 0.12,
  thick: 0.16,
  thicker: 0.2,
  thickest: 0.38,
  heavy: 0.7,
  heavier: 0.8,
  heaviest: 0.9,
} as const;

export type Opacity = ValueOf<typeof OPACITY>;
export const opacity = defineVars(OPACITY);

/**
 * @description duration
 */
export const duration = defineVars({
  none: "0s",
  shortest: "0.1s",
  short: "0.2s",
  medium: "0.3s",
  long: "0.5s",
  longest: "1s",
});

/**
 * @zh 响应式断点（Material Design 3 Window size classes）。值为媒体查询条件，
 * 可直接传入 `matchMedia` / `useMediaQuery`；StyleX 样式中的媒体查询仍需直接书写字面量。
 * @en Responsive breakpoints (Material Design 3 window size classes). Values are media query
 * conditions that can be passed to `matchMedia` / `useMediaQuery`; StyleX styles still require
 * literal media query keys.
 */
export const breakpoints = {
  compact: "(max-width: 599.98px)",
  medium: "(min-width: 600px) and (max-width: 839.98px)",
  expanded: "(min-width: 840px) and (max-width: 1199.98px)",
  large: "(min-width: 1200px) and (max-width: 1599.98px)",
  extraLarge: "(min-width: 1600px)",
} as const;

/**
 * @zh 窗口尺寸分级名称。
 * @en Window size class name.
 */
export type Breakpoint = keyof typeof breakpoints;
