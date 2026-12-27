import type { Dayjs } from "dayjs";
import type { ComponentProps } from "./element";

/**
 * @zh 日期选择器类型
 * @en Date picker type
 */
export type DatePickerType = "date" | "month";

/**
 * @zh 日期选择器属性
 * @en Date picker props
 */
export interface DatePickerProps extends ComponentProps {
  /**
   * @zh 选中值
   * @en Selected value
   * @default void 0
   */
  value?: Dayjs;

  /**
   * @zh 值变化回调
   * @en Change handler
   * @default void 0
   */
  onChange?: (value: Dayjs) => void;

  /**
   * @zh 选择器类型：按日或按月
   * @en Picker type: by day or by month
   * @default "date"
   */
  picker?: DatePickerType;

  /**
   * @zh 输入框展示格式；默认 date 为 YYYY-MM-DD，month 为 YYYY-MM
   * @en Display format; defaults to YYYY-MM-DD for date and YYYY-MM for month
   * @default void 0
   */
  format?: string;

  /**
   * @zh 输入框标签（透传给 Input 的浮动 label）
   * @en Input label (forwarded to Input's floating label)
   * @default void 0
   */
  label?: string;

  /**
   * @zh 占位文本
   * @en Placeholder text
   * @default void 0
   */
  placeholder?: string;
}
