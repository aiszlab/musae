import React, { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Notification, useNotification } from "../dist";

const meta: Meta = {
  title: "notification",
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

const TYPES = ["success", "error", "info", "warning", "loading"] as const;
const PLACEMENTS = [
  "top",
  "top-left",
  "top-right",
  "bottom",
  "bottom-left",
  "bottom-right",
] as const;

/** 全部通知类型 */
export const Types: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: 16 }}>
      {TYPES.map((type) => (
        <Button
          key={type}
          variant="outlined"
          onClick={() =>
            Notification.open({
              type,
              title: "通知标题",
              description: `这是一条 ${type} 类型的通知`,
            })
          }
        >
          {type}
        </Button>
      ))}
    </div>
  ),
};

/** 六个展示位置 */
export const Placements: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: 16 }}>
      {PLACEMENTS.map((placement) => (
        <Button
          key={placement}
          variant="outlined"
          onClick={() =>
            Notification.info({
              title: placement,
              description: `通知出现在 ${placement} 位置`,
              placement,
            })
          }
        >
          {placement}
        </Button>
      ))}
    </div>
  ),
};

/** 不带标题的简洁通知 */
export const WithoutTitle: Story = {
  render: () => (
    <div style={{ padding: 16 }}>
      <Button
        onClick={() =>
          Notification.info({
            description: "仅包含描述内容的简洁通知",
          })
        }
      >
        Open
      </Button>
    </div>
  ),
};

/** 可关闭 / 不可关闭 */
export const Closable: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: 16 }}>
      <Button
        onClick={() =>
          Notification.info({
            title: "可关闭",
            description: "点击右侧关闭图标立即关闭通知",
            closable: true,
          })
        }
      >
        closable
      </Button>
      <Button
        variant="outlined"
        onClick={() =>
          Notification.info({
            title: "不可关闭",
            description: "没有关闭图标，等待自动关闭",
            closable: false,
          })
        }
      >
        not closable
      </Button>
    </div>
  ),
};

/** 自动关闭时长 */
export const Duration: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: 16 }}>
      <Button
        onClick={() =>
          Notification.success({
            title: "1 秒",
            description: "1 秒后自动关闭",
            duration: 1000,
          })
        }
      >
        duration: 1000
      </Button>
      <Button
        variant="outlined"
        onClick={() =>
          Notification.info({
            title: "默认",
            description: "默认 3 秒后自动关闭",
          })
        }
      >
        default
      </Button>
      <Button
        variant="outlined"
        onClick={() =>
          Notification.warning({
            title: "常驻",
            description: "duration 为 0 时不会自动关闭，需要手动关闭",
            duration: 0,
          })
        }
      >
        duration: 0
      </Button>
    </div>
  ),
};

/** 同一位置多条通知堆叠 */
export const Stacked: Story = {
  render: () => {
    const counter = useRef(0);
    const [count, setCount] = useState(0);

    return (
      <div style={{ padding: 16 }}>
        <Button
          onClick={() => {
            counter.current += 1;
            setCount(counter.current);
            Notification.info({
              title: `通知 ${counter.current}`,
              description: "同一位置的多条通知会纵向堆叠",
              placement: "top-right",
            });
          }}
        >
          Add notification
        </Button>
        <p style={{ marginTop: 8 }}>已发送 {count} 条通知</p>
      </div>
    );
  },
};

/** 使用 useNotification 管理通知与渲染容器 */
export const UseNotification: Story = {
  render: () => {
    const [notifier, holder] = useNotification({ placement: "bottom-right" });

    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: 16 }}>
        <Button
          onClick={() =>
            notifier.success({
              title: "useNotification",
              description: "通过 useNotification 返回的 notifier 打开通知，holder 负责渲染",
            })
          }
        >
          success
        </Button>
        <Button
          variant="outlined"
          onClick={() =>
            notifier.loading({
              title: "加载中",
              description: "notifier 支持 loading 类型",
              duration: 2000,
            })
          }
        >
          loading
        </Button>
        {holder}
      </div>
    );
  },
};
