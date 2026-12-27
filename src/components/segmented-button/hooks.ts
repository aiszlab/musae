import { useMemo, type Key } from "react";
import { isArray, isUndefined, toggle, useControlledState, useEvent } from "@aiszlab/relax";
import type { Partialable } from "@aiszlab/relax/types";
import type { SegmentedButtonOption } from "../../types/segmented-button";

/**
 * @zh 选中值：单选为单个 key，多选为 key 数组
 * @en Selected value: a single key in single-select mode, or an array of keys in multi-select mode
 */
export type SelectedValue = Key | Key[];

/**
 * @zh useSegmentedButton 参数
 * @en useSegmentedButton params
 */
interface Params {
  options: SegmentedButtonOption[];
  value?: SelectedValue;
  defaultValue?: SelectedValue;
  multiple?: boolean;
  onChange?: (value: SelectedValue) => void;
}

/**
 * @zh 管理分段按钮的选中状态（单选 / 多选、受控 / 非受控）
 * @en Manages segmented button selection state (single / multiple, controlled / uncontrolled)
 */
export const useSegmentedButton = ({
  options,
  value,
  defaultValue,
  multiple = false,
  onChange,
}: Params) => {
  const defaultSelected = useMemo<Partialable<SelectedValue>>(() => {
    if (!isUndefined(defaultValue)) {
      if (multiple) return isArray(defaultValue) ? defaultValue : [defaultValue];
      return isArray(defaultValue) ? defaultValue[0] : defaultValue;
    }

    if (multiple) return [];
    return options.find((option) => !option.disabled)?.value;
  }, [defaultValue, multiple, options]);

  const [selected, setSelected] = useControlledState<Partialable<SelectedValue>>(value, {
    defaultState: defaultSelected,
    onChange: useEvent((next) => {
      if (isUndefined(next)) return;
      onChange?.(next);
    }),
  });

  const selectedValues = useMemo<Key[]>(() => {
    if (isArray(selected)) return selected;
    return isUndefined(selected) ? [] : [selected];
  }, [selected]);

  const selectedKeys = useMemo(() => new Set(selectedValues), [selectedValues]);

  const select = useEvent((key: Key) => {
    if (multiple) {
      setSelected(toggle(selectedValues, key));
      return;
    }

    if (selected === key) return;
    setSelected(key);
  });

  return { selectedKeys, select };
};
