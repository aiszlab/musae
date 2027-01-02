import { create as $create, firstThatWorks } from "@stylexjs/stylex";
import { spacing } from "../theme/tokens.stylex";

const select = $create({
  pickable: {
    padding: spacing.xxxxxsmall,
  },
});

const selector = $create({
  input: {
    gap: spacing.xxxxxsmall,
    flexWrap: "wrap",
  },
});

const selections = $create({
  container: {
    display: "flex",
    flexDirection: "column",
    maxHeight: firstThatWorks("70dvh", "70vh"),
    paddingBottom: `calc(${spacing.large} + env(safe-area-inset-bottom))`,
  },

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xxsmall,
    paddingInline: spacing.large,
    paddingBlock: spacing.xxsmall,
    flexShrink: 0,
  },

  actions: {
    display: "flex",
    alignItems: "center",
    gap: spacing.xxxxxsmall,
  },

  search: {
    paddingInline: spacing.large,
    paddingBottom: spacing.xxsmall,
    flexShrink: 0,
  },

  list: {
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    overscrollBehavior: "contain",
    paddingInline: spacing.xxxxxsmall,
  },

  footer: {
    display: "flex",
    justifyContent: "flex-end",
    paddingInline: spacing.large,
    paddingTop: spacing.xxsmall,
    flexShrink: 0,
  },
});

const styles = {
  select,
  selector,
  selections,
};

export default styles;
