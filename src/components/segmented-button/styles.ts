import { create as $create } from "@stylexjs/stylex";
import { duration, sizes, spacing } from "../theme/tokens.stylex";
import { $label } from "../theme/theme";
import { type ThemeColorVariable } from "../../hooks/use-theme-color-vars";

/**
 * @zh 分段按钮容器：全圆角外框、1px outline 描边、40px 标准高度
 * @en Segmented button container: fully rounded outline border, 40px standard height
 */
const segmentedButton = $create({
  base: {
    display: "inline-flex",
    alignItems: "stretch",
    width: sizes.fit,
    maxWidth: sizes.full,
    height: sizes.xlarge,
    boxSizing: "border-box",
    overflow: "hidden",
    verticalAlign: "middle",

    borderWidth: sizes.smallest,
    borderStyle: "solid",
    borderColor: "var(--color-outline)" satisfies ThemeColorVariable,
    borderRadius: sizes.infinity,
    backgroundColor: "transparent",
  },

  disabled: {
    borderColor: "var(--color-on-surface-opacity-12)" satisfies ThemeColorVariable,
  },
});

/**
 * @zh 单个分段按钮：未选中用 on-surface，选中用 secondary-container
 * @en A single segment: on-surface when unselected, secondary-container when selected
 */
const segment = $create({
  base: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xxsmall,
    flex: "1 1 auto",
    minWidth: 0,
    height: sizes.full,
    boxSizing: "border-box",
    paddingBlock: spacing.none,
    paddingInline: spacing.medium,
    overflow: "hidden",
    cursor: "pointer",
    borderWidth: sizes.none,
    backgroundColor: "transparent",
    color: "var(--color-on-surface)" satisfies ThemeColorVariable,
    fontFamily: "inherit",
    whiteSpace: "nowrap",

    transitionProperty: "background-color, color",
    transitionDuration: duration.short,

    // Material 3 state layer (8% hover, 10% focus/pressed) drawn with currentColor
    "::after": {
      content: "''",
      position: "absolute",
      inset: sizes.none,
      pointerEvents: "none",
      backgroundColor: "currentColor",
      opacity: 0,
      transitionProperty: "opacity",
      transitionDuration: duration.short,
    },
  },

  separator: {
    borderInlineStartWidth: sizes.smallest,
    borderInlineStartStyle: "solid",
    borderInlineStartColor: "var(--color-outline)" satisfies ThemeColorVariable,
  },

  selected: {
    backgroundColor: "var(--color-secondary-container)" satisfies ThemeColorVariable,
    color: "var(--color-on-secondary-container)" satisfies ThemeColorVariable,
  },

  disabled: {
    cursor: "not-allowed",
    color: "var(--color-on-surface-opacity-38)" satisfies ThemeColorVariable,
  },

  selectedDisabled: {
    backgroundColor: "var(--color-on-surface-opacity-12)" satisfies ThemeColorVariable,
  },

  separatorDisabled: {
    borderInlineStartColor: "var(--color-on-surface-opacity-12)" satisfies ThemeColorVariable,
  },

  interactive: {
    ":hover::after": {
      "@media (hover: hover)": {
        opacity: 0.08,
      },
    },

    ":focus-visible::after": {
      opacity: 0.1,
    },

    ":active::after": {
      opacity: 0.1,
    },

    ":focus-visible": {
      outlineWidth: sizes.xxxxxxxxxxsmall,
      outlineStyle: "solid",
      outlineColor: "var(--color-primary)" satisfies ThemeColorVariable,
      outlineOffset: `calc(-1 * ${sizes.xxxxxxxxxxsmall})`,
    },
  },
});

const icon = $create({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});

const label = $create({
  base: {
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
});

const styles = {
  segmentedButton,
  segment,
  icon,
  label,
  typography: $label.large,
};

export default styles;
