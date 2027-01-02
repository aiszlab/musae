import type { InputProps } from "./input";

/**
 * @zh 数字输入变更原因
 * @en Reason for a number input change
 */
export type NumberInputChangeReason = "input" | "step" | "blur" | "clear";

/**
 * @zh 数字输入变更详情
 * @en Details of a number input change
 */
export interface NumberInputChangeDetails {
  /**
   * @zh 未格式化的原始输入文本
   * @en Raw unformatted input value
   */
  inputValue: string;

  /**
   * @zh 变更原因
   * @en Change reason
   */
  reason: NumberInputChangeReason;
}

/**
 * @zh 数字输入组件属性
 * @en Number input component props
 */
export interface NumberInputProps extends Omit<
  InputProps,
  "value" | "onChange" | "type" | "inputMode"
> {
  /**
   * @zh 受控数值，`null` 表示空值
   * @en Controlled numeric value, `null` means empty
   */
  value?: number | null;

  /**
   * @zh 非受控默认值，`null` 表示空值
   * @en Uncontrolled default value, `null` means empty
   */
  defaultValue?: number | null;

  /**
   * @zh 数值变化回调，失焦时会把越界值夹紧到范围内
   * @en Value change handler; out-of-range values are clamped on blur
   */
  onChange?: (value: number | null, details: NumberInputChangeDetails) => void;

  /**
   * @zh 允许的最小值
   * @en Minimum allowed value
   */
  min?: number;

  /**
   * @zh 允许的最大值
   * @en Maximum allowed value
   */
  max?: number;

  /**
   * @zh 步进值，默认 1
   * @en Step amount, defaults to 1
   */
  step?: number;

  /**
   * @zh 小数位数，0 表示只允许整数
   * @en Number of fraction digits; 0 only allows integers
   */
  precision?: number;

  /**
   * @zh 是否允许输入小数，默认 true
   * @en Whether decimals are allowed, defaults to true
   */
  allowDecimal?: boolean;

  /**
   * @zh 是否允许输入负数，默认 true
   * @en Whether negative numbers are allowed, defaults to true
   */
  allowNegative?: boolean;

  /**
   * @zh 显示格式化函数
   * @en Display formatter
   */
  formatter?: (value: string, info: { userTyping: boolean }) => string;

  /**
   * @zh 格式化文本解析函数，与 formatter 成对使用
   * @en Parser for formatted text, used together with formatter
   */
  parser?: (display: string) => string;

  /**
   * @zh 是否允许鼠标滚轮步进，默认 false
   * @en Whether mouse wheel stepping is allowed, defaults to false
   */
  wheel?: boolean;
}
