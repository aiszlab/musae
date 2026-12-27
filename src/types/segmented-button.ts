import type { Key, ReactNode } from "react";
import type { ComponentProps } from "./element";

/**
 * @zh 分段按钮选项
 * @en Segmented button option
 */
export interface SegmentedButtonOption {
  /**
   * @zh 选项值
   * @en Option value
   */
  value: Key;

  /**
   * @zh 选项文本
   * @en Option label
   */
  label: ReactNode;

  /**
   * @zh 未选中时展示的图标，选中时默认替换为对勾图标
   * @en Icon displayed when unselected, replaced by the check icon when selected by default
   */
  icon?: ReactNode;

  /**
   * @zh 是否禁用
   * @en Whether the option is disabled
   * @default false
   */
  disabled?: boolean;
}

/**
 * @zh 分段按钮公共属性
 * @en Shared segmented button props
 */
interface BaseSegmentedButtonProps extends ComponentProps {
  /**
   * @zh 选项列表
   * @en Options
   */
  options: SegmentedButtonOption[];

  /**
   * @zh 是否禁用整个组件
   * @en Whether the whole component is disabled
   * @default false
   */
  disabled?: boolean;

  /**
   * @zh 选中时是否展示对勾图标
   * @en Whether to show a check icon when selected
   * @default true
   */
  showSelectedIcon?: boolean;

  /**
   * @zh 分组无障碍名称
   * @en Accessible name of the group
   */
  ariaLabel?: string;
}

/**
 * @zh 单选分段按钮属性
 * @en Single-select segmented button props
 */
export interface SegmentedButtonSingleProps extends BaseSegmentedButtonProps {
  /**
   * @zh 是否多选
   * @en Whether multiple selection is allowed
   * @default false
   */
  multiple?: false;

  /**
   * @zh 选中值
   * @en Selected value
   */
  value?: Key;

  /**
   * @zh 默认选中值（非受控）
   * @en Default selected value (uncontrolled)
   */
  defaultValue?: Key;

  /**
   * @zh 选中值变化时触发
   * @en Triggered when the selected value changes
   */
  onChange?: (value: Key) => void;
}

/**
 * @zh 多选分段按钮属性
 * @en Multi-select segmented button props
 */
export interface SegmentedButtonMultipleProps extends BaseSegmentedButtonProps {
  /**
   * @zh 是否多选
   * @en Whether multiple selection is allowed
   */
  multiple: true;

  /**
   * @zh 选中值列表
   * @en Selected values
   */
  value?: Key[];

  /**
   * @zh 默认选中值列表（非受控）
   * @en Default selected values (uncontrolled)
   */
  defaultValue?: Key[];

  /**
   * @zh 选中值变化时触发
   * @en Triggered when the selected values change
   */
  onChange?: (value: Key[]) => void;
}

/**
 * @zh 分段按钮属性
 * @en Segmented button props
 */
export type SegmentedButtonProps = SegmentedButtonSingleProps | SegmentedButtonMultipleProps;
