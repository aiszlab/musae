import React, { type Key, type MouseEvent } from "react";
import { useEvent } from "@aiszlab/relax";
import { stringify } from "@aiszlab/relax/class-name";
import { props as $props } from "@stylexjs/stylex";
import { useClassNames } from "../../hooks/use-class-names";
import { Ripple, useRipple } from "../ripple";
import { IconCheck } from "../icon/icons";
import { CLASS_NAMES } from "./context";
import styles from "./styles";
import type { SegmentedButtonOption } from "../../types/segmented-button";

interface Props {
  option: SegmentedButtonOption;
  selected: boolean;
  disabled: boolean;
  separated: boolean;
  showSelectedIcon: boolean;
  onSelect: (value: Key) => void;
}

/**
 * @zh 单个分段按钮，负责渲染图标、文本和按压水波纹
 * @en A single segment rendering the icon, label and press ripple
 */
const Segment = ({ option, selected, disabled, separated, showSelectedIcon, onSelect }: Props) => {
  const classNames = useClassNames(CLASS_NAMES);
  const { ripples, add, clear } = useRipple({ isDisabled: disabled });

  const click = useEvent((event: MouseEvent<HTMLButtonElement>) => {
    add(event);
    onSelect(option.value);
  });

  const icon = selected && showSelectedIcon ? <IconCheck size={18} /> : option.icon;

  const styled = {
    segment: $props(
      styles.segment.base,
      styles.typography,
      separated && styles.segment.separator,
      selected && styles.segment.selected,
      disabled && styles.segment.disabled,
      selected && disabled && styles.segment.selectedDisabled,
      separated && disabled && styles.segment.separatorDisabled,
      !disabled && styles.segment.interactive,
    ),
    icon: $props(styles.icon.base),
    label: $props(styles.label.base),
  };

  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      className={stringify(classNames.segment, styled.segment.className)}
      style={styled.segment.style}
      onClick={click}
    >
      {!!icon && (
        <span
          className={stringify(classNames.icon, styled.icon.className)}
          style={styled.icon.style}
        >
          {icon}
        </span>
      )}

      <span
        className={stringify(classNames.label, styled.label.className)}
        style={styled.label.style}
      >
        {option.label}
      </span>

      <Ripple ripples={ripples} onClear={clear} />
    </button>
  );
};

export default Segment;
