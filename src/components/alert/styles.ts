import { create as $create } from "@stylexjs/stylex";
import { sizes, spacing } from "../theme/tokens.stylex";
import { type ThemeColorVariable } from "../../hooks/use-theme-color-vars";

/**
 * @zh 提示样式：M3 圆角、语义容器色与图标强调色
 * @en Alert styles: M3 corner shape, semantic container color and icon accent
 */
const alert = $create({
  base: {
    display: "flex",
    alignItems: "flex-start",
    gap: spacing.medium,
    paddingBlock: spacing.medium,
    paddingInline: spacing.large,
    borderRadius: sizes.xxxxsmall,
    boxSizing: "border-box",
  },

  filled: {
    backgroundColor: "var(--alert-container)",
    color: "var(--alert-on-container)",
  },

  outlined: {
    backgroundColor: "var(--color-surface)" satisfies ThemeColorVariable,
    color: "var(--color-on-surface)" satisfies ThemeColorVariable,
    borderWidth: sizes.smallest,
    borderStyle: "solid",
    borderColor: "var(--color-outline-variant)" satisfies ThemeColorVariable,
  },

  standard: {
    color: "var(--color-on-surface)" satisfies ThemeColorVariable,
  },
});

const leading = $create({
  base: {
    display: "inline-flex",
    alignItems: "center",
    flexShrink: 0,
    color: "var(--alert-accent)",
    marginTop: spacing.xxxxxsmall,
  },
});

const content = $create({
  base: {
    display: "flex",
    flexDirection: "column",
    gap: spacing.xxxxxsmall,
    flex: 1,
    minWidth: 0,
  },
});

const title = $create({
  base: {},
});

const description = $create({
  base: {
    wordBreak: "break-word",
  },
});

const action = $create({
  base: {
    display: "inline-flex",
    alignItems: "center",
    flexShrink: 0,
  },
});

const styles = {
  alert,
  leading,
  content,
  title,
  description,
  action,
};

export default styles;
