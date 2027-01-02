import styles from "./styles";
import React, { type CSSProperties, type ReactNode } from "react";
import { stringify } from "@aiszlab/relax/class-name";
import { props as $props } from "@stylexjs/stylex";
import { useClassNames } from "../../hooks/use-class-names";
import { useThemeColorVars } from "../../hooks/use-theme-color-vars";
import { IconButton } from "../icon-button";
import { IconCheckCircle, IconClose, IconError, IconInfo, IconWarningAmber } from "../icon/icons";
import { $body, $label } from "../theme/theme";
import { CLASS_NAMES } from "./context";
import type { AlertProps, AlertType } from "../../types/alert";

const ICONS: Record<AlertType, ReactNode> = {
  info: <IconInfo size="large" />,
  success: <IconCheckCircle size="large" />,
  warning: <IconWarningAmber size="large" />,
  error: <IconError size="large" />,
};

const TYPE_VARS: Record<AlertType, Record<string, string>> = {
  info: {
    "--alert-accent": "var(--color-primary)",
    "--alert-container": "var(--color-primary-container)",
    "--alert-on-container": "var(--color-on-primary-container)",
  },
  success: {
    "--alert-accent": "var(--color-success)",
    "--alert-container": "color-mix(in srgb, var(--color-success) 16%, var(--color-surface))",
    "--alert-on-container": "var(--color-on-surface)",
  },
  warning: {
    "--alert-accent": "var(--color-warning)",
    "--alert-container": "color-mix(in srgb, var(--color-warning) 20%, var(--color-surface))",
    "--alert-on-container": "var(--color-on-surface)",
  },
  error: {
    "--alert-accent": "var(--color-error)",
    "--alert-container": "var(--color-error-container)",
    "--alert-on-container": "var(--color-on-error-container)",
  },
};

/**
 * @zh 提示组件，用于在页面内展示静态的状态说明或提醒。
 * @en Alert component for showing static inline status messages or notices.
 */
const Alert = ({
  type = "info",
  variant = "filled",
  title,
  children,
  icon,
  action,
  closable = false,
  onClose,
  className,
  style,
}: AlertProps) => {
  const classNames = useClassNames(CLASS_NAMES);
  const themeColorVars = useThemeColorVars([
    "primary",
    "primary-container",
    "on-primary-container",
    "error",
    "error-container",
    "on-error-container",
    "success",
    "warning",
    "surface",
    "on-surface",
    "outline-variant",
  ]);

  const styled = {
    alert: $props(styles.alert.base, styles.alert[variant]),
    leading: $props(styles.leading.base),
    content: $props(styles.content.base),
    title: $props($label.large, styles.title.base),
    description: $props($body.medium, styles.description.base),
    action: $props(styles.action.base),
  };

  const leadingIcon = icon === false ? null : (icon ?? ICONS[type]);

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={stringify(classNames.alert, className, styled.alert.className)}
      style={{
        ...styled.alert.style,
        ...themeColorVars,
        ...(TYPE_VARS[type] as CSSProperties),
        ...style,
      }}
    >
      {leadingIcon && (
        <span
          className={stringify(classNames.leading, styled.leading.className)}
          style={styled.leading.style}
        >
          {leadingIcon}
        </span>
      )}

      <div
        className={stringify(classNames.content, styled.content.className)}
        style={styled.content.style}
      >
        {!!title && (
          <div
            className={stringify(classNames.title, styled.title.className)}
            style={styled.title.style}
          >
            {title}
          </div>
        )}

        {!!children && (
          <div
            className={stringify(classNames.description, styled.description.className)}
            style={styled.description.style}
          >
            {children}
          </div>
        )}
      </div>

      {!!action && (
        <div
          className={stringify(classNames.action, styled.action.className)}
          style={styled.action.style}
        >
          {action}
        </div>
      )}

      {closable && (
        <IconButton variant="text" size="xsmall" onClick={onClose}>
          <IconClose />
        </IconButton>
      )}
    </div>
  );
};

export default Alert;
