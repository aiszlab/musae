import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { Alert } from "../dist";

const meta: Meta = {
  title: "alert",
  parameters: {},
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Types: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 480 }}>
      <Alert type="info" title="估算说明">
        结果以银行实际还款计划为准
      </Alert>
      <Alert type="success" title="已保存">
        规则已添加到提前还款方案
      </Alert>
      <Alert type="warning" title="注意">
        第 12 期提前还款金额超过剩余本金
      </Alert>
      <Alert type="error" title="输入有误">
        当前输入有误，结果未更新。
      </Alert>
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 480 }}>
      <Alert variant="filled" title="Filled">
        使用语义容器色
      </Alert>
      <Alert variant="outlined" title="Outlined">
        描边样式
      </Alert>
      <Alert variant="standard" title="Standard">
        无容器背景
      </Alert>
    </div>
  ),
};

export const Closable: Story = {
  render: () => (
    <Alert type="info" closable onClose={() => {}}>
      可关闭提示
    </Alert>
  ),
};
