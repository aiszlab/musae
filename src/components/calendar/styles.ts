import { create as $create } from "@stylexjs/stylex";
import { spacing, sizes } from "../theme/tokens.stylex";
import { type ThemeColorVariable } from "../../hooks/use-theme-color-vars";

const calendar = $create({
  base: {
    width: "fit-content",
  },

  header: {
    display: "flex",
    alignItems: "center",
    columnGap: spacing.xxsmall,
    paddingInline: spacing.medium,
    color: "var(--color-on-surface-variant)" satisfies ThemeColorVariable,
  },

  heading: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
  },

  body: {
    borderCollapse: "separate",
    borderSpacing: spacing.xxxxxsmall,
  },
});

const hooks = $create({
  cell: {
    height: sizes.large,
    width: sizes.large,
    padding: spacing.none,
    textAlign: "center",
  },

  header: {
    color: "var(--color-on-surface-variant)" satisfies ThemeColorVariable,
  },

  date: {
    position: "relative",

    "::before": {
      content: "''",
      position: "absolute",
      backgroundColor: "var(--color-secondary-container)" satisfies ThemeColorVariable,
      height: sizes.xlarge,
    },
  },

  hidden: {
    visibility: "hidden",
  },

  range: {
    "::before": {
      insetInlineStart: `calc(${spacing.xxxxxxsmall} * -1)`,
      insetInlineEnd: `calc(${spacing.xxxxxxsmall} * -1)`,
    },
  },

  from: {
    "::before": {
      insetInlineStart: "50%",
      insetInlineEnd: `calc(${spacing.xxxxxxsmall} * -1)`,
    },
  },

  to: {
    "::before": {
      insetInlineStart: `calc(${spacing.xxxxxxsmall} * -1)`,
      insetInlineEnd: "50%",
    },
  },

  trigger: {
    margin: spacing.auto,
  },
});
const contributionCalendar = $create({
  base: {
    borderCollapse: "separate",
    borderSpacing: spacing.xxxxxsmall,
  },

  scrollable: {
    maxWidth: "max-content",
    overflow: "auto",
  },
});

const cell = $create({
  base: {
    minWidth: sizes.xxxxxxsmall,
    minHeight: sizes.xxxxxxsmall,
    padding: spacing.none,
    borderRadius: sizes.xxxxxxxxxxsmall,
    cursor: "pointer",
    backgroundColor: "var(--color-primary)",
  },
});

const weekday = $create({
  cell: {
    padding: 0,
  },

  base: {
    height: sizes.xxxxxxsmall,
    overflow: "visible",
    display: "flex",
    alignItems: "center",
  },
});

const month = $create({
  cell: {
    padding: 0,
    position: "relative",
  },

  leading: {
    visibility: "hidden",
  },

  base: {
    position: "absolute",
    insetBlockStart: 0,
    insetInlineStart: 0,
  },
});

const legend = $create({
  base: {
    paddingBlock: spacing.xxxxxsmall,
    paddingInline: spacing.xxxxxxlarge,
    display: "flex",
    justifyContent: "flex-end",
  },
});

const levels = $create({
  base: {
    display: "flex",
    gap: spacing.xxxxxsmall,
    alignItems: "center",
  },

  level: {
    width: sizes.xxxxxxsmall,
    height: sizes.xxxxxxsmall,
    borderRadius: sizes.xxxxxxxxxxsmall,
  },
});

const grid = $create({
  cell: {
    height: sizes.xlarge,
    width: sizes.xxxxxxlarge,
    padding: spacing.none,
    textAlign: "center",
  },

  trigger: {
    width: sizes.full,
  },
});

const styles = {
  calendar,
  hooks,
  contributionCalendar,
  cell,
  weekday,
  month,
  legend,
  levels,
  grid,
};

export default styles;
