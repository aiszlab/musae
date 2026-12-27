import type { ReactNode } from "react";
import type { ComponentProps } from "./element";

/**
 * @zh 提示类型
 * @en Alert type
 */
export type AlertType = "info" | "success" | "warning" | "error";

/**
 * @zh 提示样式变体
 * @en Alert variant
 */
export type AlertVariant = "filled" | "outlined" | "standard";

/**
 * @zh 提示组件属性
 * @en Alert component props
 */
export interface AlertProps extends ComponentProps {
  /**
   * @zh 提示类型
   * @en Alert type
   * @default "info"
   */
  type?: AlertType;

  /**
   * @zh 样式变体
   * @en Alert variant
   * @default "filled"
   */
  variant?: AlertVariant;

  /**
   * @zh 标题
   * @en Title
   * @default void 0
   */
  title?: ReactNode;

  /**
   * @zh 描述内容
   * @en Description content
   * @default void 0
   */
  children?: ReactNode;

  /**
   * @zh 自定义图标；传入 `false` 隐藏图标
   * @en Custom icon; pass `false` to hide the icon
   * @default void 0
   */
  icon?: ReactNode | false;

  /**
   * @zh 操作区内容
   * @en Action content
   * @default void 0
   */
  action?: ReactNode;

  /**
   * @zh 是否可关闭
   * @en Whether closable
   * @default false
   */
  closable?: boolean;

  /**
   * @zh 关闭回调
   * @en Close handler
   * @default void 0
   */
  onClose?: VoidFunction;
}
