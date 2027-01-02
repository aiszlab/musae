import { MouseEvent, createContext, useContext, useMemo, useRef, useState } from "react";
import type { Palette, ContextValue, Mode, ToggleOptions } from "../../types/theme";
import { toColorRoles } from "../../utils/color-role";
import { isFunction, useEvent, useMounted } from "@aiszlab/relax";
import { create as $create, props as $props } from "@stylexjs/stylex";
import { normalize } from "@aiszlab/relax/class-name";
import { Observable, type Subscriber, distinctUntilChanged } from "rxjs";

export const PALETTE: Readonly<Palette> = {
  primary: {
    "0": "#000000",
    "10": "#21005D",
    "20": "#381E72",
    "30": "#4F378B",
    "40": "#6750A4",
    "50": "#7F67BE",
    "60": "#9A82DB",
    "70": "#B69DF8",
    "80": "#D0BCFF",
    "90": "#EADDFF",
    "95": "#F6EDFF",
    "99": "#FFFBFE",
    "100": "#FFF",
  },
  secondary: {
    "0": "#000000",
    "10": "#1D192B",
    "20": "#332D41",
    "30": "#4A4458",
    "40": "#625B71",
    "50": "#7A7289",
    "60": "#958DA5",
    "70": "#B0A7C0",
    "80": "#CCC2DC",
    "90": "#E8DEF8",
    "95": "#F6EDFF",
    "99": "#FFFBFE",
    "100": "#FFF",
  },
  tertiary: {
    "0": "#000000",
    "10": "#31111D",
    "20": "#492532",
    "30": "#633B48",
    "40": "#7D5260",
    "50": "#986977",
    "60": "#B58392",
    "70": "#D29DAC",
    "80": "#EFB8C8",
    "90": "#FFD8E4",
    "95": "#FFECF1",
    "99": "#FFFBFA",
    "100": "#FFF",
  },
  error: {
    "0": "#000000",
    "10": "#410E0B",
    "20": "#601410",
    "30": "#8C1D18",
    "40": "#B3261E",
    "50": "#DC362E",
    "60": "#E46962",
    "70": "#EC928E",
    "80": "#F2B8B5",
    "90": "#F9DEDC",
    "95": "#FCEEEE",
    "99": "#FFFBF9",
    "100": "#FFF",
  },
  neutral: {
    "0": "#000000",
    "10": "#1D1B20",
    "20": "#48464C",
    "30": "#48464C",
    "40": "#605D64",
    "50": "#79767D",
    "60": "#938F96",
    "70": "#AEA9B1",
    "80": "#CAC5CD",
    "90": "#E6E0E9",
    "95": "#F5EFF7",
    "99": "#FFFBFE",
    "100": "#FFF",
  },
  neutralVariant: {
    "0": "#000000",
    "10": "#1D1A22",
    "20": "#322F37",
    "30": "#49454F",
    "40": "#605D66",
    "50": "#79747E",
    "60": "#938F99",
    "70": "#AEA9B4",
    "80": "#CAC4D0",
    "90": "#E7E0EC",
    "95": "#F5EEFA",
    "99": "#FFFBFE",
    "100": "#FFF",
  },
  success: {
    "0": "#36c450",
    "100": "#34be4d",
  },
  warning: {
    "0": "#ffce22",
    "100": "#ffce22",
  },
};

const styles = $create({
  base: {
    "::view-transition-old(root)": {
      animationName: "none",
      mixBlendMode: "normal",
    },

    "::view-transition-new(root)": {
      animationName: "none",
      mixBlendMode: "normal",
    },
  },

  light: {
    colorScheme: "light",
    backgroundColor: "var(--color-light)",
  },

  lighting: {
    "::view-transition-old(root)": {
      zIndex: 9999,
    },

    "::view-transition-new(root)": {
      zIndex: 1,
    },
  },

  dark: {
    colorScheme: "dark",
    backgroundColor: "var(--color-dark)",
  },

  darking: {
    "::view-transition-old(root)": {
      zIndex: 1,
    },

    "::view-transition-new(root)": {
      zIndex: 9999,
    },
  },
});

/**
 * @description
 * theme context
 */
export const Context = createContext<ContextValue>({
  colors: toColorRoles(PALETTE, "light"),
  mode: "light",
  toggle: () => "dark",
});

/**
 * @author murukal
 *
 * @description
 * hook wrapper for emotion theme hook
 * because emotion theme has the default value
 * but the default value can not be changed
 * set the preset theme for musae ui component
 */
export const useTheme = () => {
  const context = useContext(Context);
  return context;
};

/**
 * @description
 * inject css names and styles into html element
 * for animations
 */
export const useSwitchable = ({
  theme,
  defaultMode = "light",
}: {
  theme: { palette: Palette };
  defaultMode?: Mode;
}) => {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const trigger = useRef<Subscriber<Mode> | null>(null);
  const colors = useMemo(() => toColorRoles(theme.palette, mode), [mode, theme.palette]);

  const styled = {
    default: $props(styles.base),
    light: $props(styles.light),
    lighting: $props(styles.lighting),
    dark: $props(styles.dark),
    darking: $props(styles.darking),
  } as const;

  const repaint = useEvent((nextMode: Mode) => {
    const isDarking = nextMode === "dark";
    setMode(nextMode);

    document.documentElement.classList.remove(
      ...normalize(styled[isDarking ? "light" : "dark"].className),
    );
    document.documentElement.classList.add(
      ...normalize(
        styled[nextMode].className,
        styled[isDarking ? "darking" : "lighting"].className,
      ),
    );
  });

  useMounted(() => {
    document.documentElement.classList.add(
      ...normalize(styled.default.className),
      ...normalize(styled[mode].className),
    );
    document.documentElement.attributeStyleMap.set("--color-light", theme.palette.neutral[100]);
    document.documentElement.attributeStyleMap.set("--color-dark", theme.palette.neutral[0]);

    new Observable<Mode>((subscriber) => {
      trigger.current = subscriber;
    })
      .pipe(distinctUntilChanged())
      .subscribe({
        next: repaint,
      });
  });

  // dark, light mode switch
  const toggle = useEvent((event?: MouseEvent, options?: ToggleOptions): Mode => {
    const isDarking = mode === "light";
    const nextMode = isDarking ? "dark" : "light";

    // dom not support animation
    if (!isFunction(document.startViewTransition)) {
      trigger.current?.next(nextMode);
      return nextMode;
    }

    const animation = document.startViewTransition(() => {
      trigger.current?.next(nextMode);
    });

    animation.ready.then(() => {
      const x = event?.clientX ?? 0;
      const y = event?.clientY ?? 0;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );
      const clipPath = [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`];

      document.documentElement.animate(
        { clipPath: isDarking ? clipPath : clipPath.toReversed() },
        {
          duration: options?.duration ?? 300,
          easing: "ease-in",
          fill: "forwards",
          pseudoElement: isDarking ? "::view-transition-new(root)" : "::view-transition-old(root)",
        },
      );
    });

    animation.finished.then(() => {
      document.documentElement.classList.remove(
        ...normalize(styled.lighting.className, styled.darking.className),
      );
    });

    return nextMode;
  });

  return {
    mode,
    toggle,
    colors,
  };
};
