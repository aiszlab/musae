import React from "react";
import { stringify } from "@aiszlab/relax/class-name";
import { props as $props } from "@stylexjs/stylex";
import { useClassNames } from "../../hooks/use-class-names";
import { useThemeColorVars } from "../../hooks/use-theme-color-vars";
import { OPACITY } from "../theme/tokens.stylex";
import { CLASS_NAMES } from "./context";
import { useSegmentedButton, type SelectedValue } from "./hooks";
import Segment from "./segment";
import styles from "./styles";
import type { SegmentedButtonProps } from "../../types/segmented-button";

const SegmentedButton = ({
  options,
  value,
  defaultValue,
  multiple = false,
  disabled = false,
  showSelectedIcon = true,
  ariaLabel,
  onChange,
  className,
  style,
}: SegmentedButtonProps) => {
  const classNames = useClassNames(CLASS_NAMES);
  const themeColorVars = useThemeColorVars([
    "outline",
    "on-surface",
    "secondary-container",
    "on-secondary-container",
    "primary",
    ["on-surface", OPACITY.thickest],
    ["on-surface", OPACITY.medium],
  ]);
  const { selectedKeys, select } = useSegmentedButton({
    options,
    value: value as SelectedValue,
    defaultValue: defaultValue as SelectedValue,
    multiple,
    onChange: onChange as ((value: SelectedValue) => void) | undefined,
  });

  const styled = {
    root: $props(styles.segmentedButton.base, disabled && styles.segmentedButton.disabled),
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={stringify(classNames.segmentedButton, className, styled.root.className)}
      style={{ ...styled.root.style, ...themeColorVars, ...style }}
    >
      {options.map((option, index) => (
        <Segment
          key={option.value}
          option={option}
          selected={selectedKeys.has(option.value)}
          disabled={disabled || !!option.disabled}
          separated={index > 0}
          showSelectedIcon={showSelectedIcon}
          onSelect={select}
        />
      ))}
    </div>
  );
};

export default SegmentedButton;
