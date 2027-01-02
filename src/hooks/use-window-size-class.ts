import { useMediaQuery } from "@aiszlab/relax";
import { breakpoints, type Breakpoint } from "../components/theme/tokens.stylex";

const QUERIES = Object.entries(breakpoints) as [Breakpoint, string][];
const MEDIA_QUERIES = QUERIES.map(([, query]) => query);

/**
 * @zh 当前视口对应的 Material Design 3 窗口尺寸分级。
 * @en Current Material Design 3 window size class for the viewport.
 */
export const useWindowSizeClass = (): Breakpoint => {
  const matches = useMediaQuery(MEDIA_QUERIES);
  const index = matches.findIndex(Boolean);
  return QUERIES[index]?.[0] ?? "expanded";
};
