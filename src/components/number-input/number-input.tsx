import React, { forwardRef, useEffect, useRef } from "react";
import { isUndefined, useComposedRef } from "@aiszlab/relax";
import { Input } from "../input";
import type { InputRef } from "../../types/input";
import type { NumberInputProps } from "../../types/number-input";
import { useNumberInput } from "./hooks";
import { getLowerBound } from "./utils";

const NumberInput = forwardRef<InputRef, NumberInputProps>(
  (
    {
      value,
      defaultValue,
      onChange,
      min,
      max,
      step,
      precision,
      allowDecimal = true,
      allowNegative = true,
      formatter,
      parser,
      wheel = false,
      disabled,
      readOnly,
      invalid,
      label,
      placeholder,
      leading,
      trailing,
      onBlur,
      onFocus,
      onKeyDown,
      ...inputProps
    },
    ref,
  ) => {
    const inputRef = useRef<InputRef>(null);
    const composedRef = useComposedRef(ref, inputRef);
    const {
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
    } = useNumberInput({
      value,
      defaultValue,
      onChange,
      min,
      max,
      step,
      precision,
      allowDecimal,
      allowNegative,
      formatter,
      parser,
      disabled,
      readOnly,
      onBlur,
      onFocus,
      onKeyDown,
    });

    useEffect(() => {
      if (!wheel || disabled || readOnly || !isFocused) return;
      const element = inputRef.current?.contextElement;
      if (!(element instanceof HTMLElement)) return;
      const listener = (event: WheelEvent) => {
        if (event.deltaY === 0) return;
        event.preventDefault();
        if (event.deltaY < 0) increase();
        else decrease();
      };
      element.addEventListener("wheel", listener, { passive: false });
      return () => element.removeEventListener("wheel", listener);
    }, [wheel, disabled, readOnly, isFocused, increase, decrease]);

    const decimalAllowed = isUndefined(decimalPrecision) || decimalPrecision > 0;
    const ariaValueMin = isUndefined(min)
      ? allowNegative
        ? undefined
        : 0
      : getLowerBound(min, allowNegative);

    return (
      <Input
        {...inputProps}
        ref={composedRef}
        type="text"
        label={label}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        invalid={invalid}
        leading={leading}
        trailing={trailing}
        value={displayValue}
        onChange={change}
        onFocus={focus}
        onBlur={blur}
        onKeyDown={keyDown}
        inputMode={decimalAllowed ? "decimal" : "numeric"}
        role="spinbutton"
        aria-valuemin={ariaValueMin}
        aria-valuemax={max}
        aria-valuenow={numberValue ?? undefined}
      />
    );
  },
);

export default NumberInput;
