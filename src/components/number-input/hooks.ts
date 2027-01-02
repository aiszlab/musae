import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { isUndefined, useEvent } from "@aiszlab/relax";
import type { NumberInputChangeReason, NumberInputProps } from "../../types/number-input";
import {
  constrainValue,
  normalizePrecision,
  normalizeZero,
  parseInput,
  sanitizeInput,
  stepValue,
  toRawString,
} from "./utils";

const normalizeValue = (value: number | null | undefined): number | null => {
  if (isUndefined(value) || value === null || !Number.isFinite(value)) return null;
  return normalizeZero(value);
};

/**
 * @zh 数字输入状态与交互逻辑
 * @en Number input state and interaction logic
 */
export const useNumberInput = ({
  value: valueProp,
  defaultValue = null,
  onChange,
  min: minProp,
  max: maxProp,
  step = 1,
  precision,
  allowDecimal = true,
  allowNegative = true,
  formatter,
  parser,
  disabled,
  readOnly,
  onBlur,
  onFocus,
  onKeyDown,
}: NumberInputProps) => {
  const min = minProp ?? Number.MIN_SAFE_INTEGER;
  const max = maxProp ?? Number.MAX_SAFE_INTEGER;
  const decimalPrecision = allowDecimal ? normalizePrecision(precision) : 0;
  const isControlled = !isUndefined(valueProp);
  const propValue = normalizeValue(valueProp);
  const [innerValue, setInnerValue] = useState<number | null>(() => normalizeValue(defaultValue));
  const currentValue = isControlled ? propValue : innerValue;
  const [inputValue, setInputValue] = useState<string>(() =>
    toRawString(currentValue, decimalPrecision),
  );
  const [isFocused, setIsFocused] = useState(false);

  const previousPropValueRef = useRef<number | null>(propValue);
  useEffect(() => {
    if (!isControlled) return;
    if (Object.is(previousPropValueRef.current, propValue)) return;
    previousPropValueRef.current = propValue;
    const parsed = parseInput(inputValue);
    if (parsed.kind === "number" && propValue !== null && parsed.value === propValue) return;
    if (parsed.kind === "empty" && propValue === null) return;
    setInputValue(toRawString(propValue, decimalPrecision));
  }, [isControlled, propValue, inputValue, decimalPrecision]);

  const emit = useEvent(
    (next: number | null, reason: NumberInputChangeReason, nextInputValue: string) => {
      if (!isControlled) setInnerValue(next);
      onChange?.(next, { inputValue: nextInputValue, reason });
    },
  );

  const change = useEvent((display: string) => {
    if (disabled || readOnly) return;
    const candidate = parser ? parser(display) : display;
    const sanitized = sanitizeInput(candidate, {
      allowDecimal,
      allowNegative,
      precision: decimalPrecision,
    });
    if (sanitized === null) return;
    setInputValue(sanitized);
    const parsed = parseInput(sanitized);
    if (parsed.kind === "number") {
      if (currentValue !== null && parsed.value === currentValue) return;
      emit(parsed.value, "input", sanitized);
      return;
    }
    if (parsed.kind === "empty" && currentValue !== null) {
      emit(null, "clear", "");
    }
  });

  const commit = useEvent(() => {
    const parsed = parseInput(inputValue);
    let nextValue: number | null;
    if (parsed.kind === "empty") {
      nextValue = null;
    } else if (parsed.kind === "invalid") {
      nextValue = currentValue;
    } else {
      nextValue = constrainValue(parsed.value, {
        min,
        max,
        allowNegative,
        precision: decimalPrecision,
      });
    }
    const raw = toRawString(nextValue, decimalPrecision);
    setInputValue(raw);
    const changed =
      nextValue === null
        ? currentValue !== null
        : currentValue === null || nextValue !== currentValue;
    if (changed) emit(nextValue, "blur", raw);
  });

  const blur = useEvent((event: FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    commit();
    onBlur?.(event);
  });

  const focus = useEvent((event: FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    onFocus?.(event);
  });

  const stepBy = useEvent((direction: 1 | -1) => {
    if (disabled || readOnly) return;
    const parsed = parseInput(inputValue);
    const baseValue = parsed.kind === "number" ? parsed.value : currentValue;
    const next = stepValue(baseValue, direction, {
      min,
      max,
      step,
      allowNegative,
      precision: decimalPrecision,
    });
    const raw = toRawString(next, decimalPrecision);
    setInputValue(raw);
    if (currentValue === null || next !== currentValue) {
      emit(next, "step", raw);
    }
  });

  const increase = useEvent(() => stepBy(1));
  const decrease = useEvent(() => stepBy(-1));

  const keyDown = useEvent((event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled || readOnly) return;
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowUp") {
      event.preventDefault();
      increase();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      decrease();
    }
  });

  const displayValue = formatter ? formatter(inputValue, { userTyping: isFocused }) : inputValue;
  const parsedCurrent = parseInput(inputValue);
  const numberValue = parsedCurrent.kind === "number" ? parsedCurrent.value : currentValue;

  return {
    displayValue,
    numberValue,
    isFocused,
    decimalPrecision,
    change,
    focus,
    blur,
    keyDown,
    increase,
    decrease,
  };
};
