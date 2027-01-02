import styles from "./styles";
import React from "react";
import { props as $props } from "@stylexjs/stylex";
import { useClassNames } from "../../hooks/use-class-names";
import { stringify } from "@aiszlab/relax/class-name";
import { Image } from "../image";
import type { GuidelineProps } from "../../types/guideline";
import { useTheme } from "../theme";
import { useLocale } from "../../locale";
import { CLASS_NAMES } from "./context";

const Guideline = ({ figure, caption, recommend = true, className, style }: GuidelineProps) => {
  const classNames = useClassNames(CLASS_NAMES);
  const theme = useTheme();
  const [locale] = useLocale("guideline");

  const styled = {
    guideline: $props(styles.guideline),
    figure: $props(styles.figure),
    label: $props(styles.label, recommend && styles.recommend),
    caption: $props(styles.caption),
  };

  return (
    <div
      className={stringify(classNames.guideline, className, styled.guideline.className)}
      style={{
        ...styled.guideline.style,
        ...style,
        "--color-error": theme.colors.error,
        "--color-success": theme.colors.success,
      }}
    >
      <Image
        src={figure}
        className={stringify(classNames.figure, styled.figure.className)}
        style={styled.figure.style}
      />

      <span
        className={stringify(classNames.label, styled.label.className)}
        style={styled.label.style}
      >
        {recommend ? locale.recommend : locale.oppose}
      </span>

      {!!caption && (
        <span
          className={stringify(classNames.caption, styled.caption.className)}
          style={styled.caption.style}
        >
          {caption}
        </span>
      )}
    </div>
  );
};

export default Guideline;
