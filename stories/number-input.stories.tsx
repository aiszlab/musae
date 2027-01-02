import type { Meta, StoryObj } from "@storybook/react-vite";
import React, { useState } from "react";
import { NumberInput } from "../dist";

const meta: Meta<typeof NumberInput> = {
  title: "number-input",
  component: NumberInput,
  parameters: {},
  tags: ["autodocs"],
  argTypes: {
    disabled: {
      type: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    invalid: {
      type: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    wheel: {
      type: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const ControlledDemo = () => {
  const [value, setValue] = useState<number | null>(1);

  return (
    <NumberInput
      label="数量（0–12）"
      value={value}
      min={0}
      max={12}
      precision={0}
      onChange={(next) => setValue(next)}
    />
  );
};

export const Normal: Story = {
  args: {
    label: "数量",
    placeholder: "请输入数字",
  },
};

export const Controlled: Story = {
  render: () => <ControlledDemo />,
};

export const ClampOnBlur: Story = {
  args: {
    label: "月数（失焦夹紧 0–12）",
    defaultValue: 5,
    min: 0,
    max: 12,
    precision: 0,
  },
};

export const Precision: Story = {
  args: {
    label: "金额",
    defaultValue: 1.5,
    precision: 2,
    step: 0.1,
  },
};

export const Formatted: Story = {
  args: {
    label: "金额",
    defaultValue: 1234.5,
    formatter: (value, info) => (info.userTyping ? value : `¥${value}`),
    parser: (display) => display.replace(/^¥/, ""),
  },
};

export const Wheel: Story = {
  args: {
    label: "滚轮步进",
    defaultValue: 5,
    min: 0,
    max: 10,
    wheel: true,
  },
};

export const Disabled: Story = {
  args: {
    label: "不可编辑",
    defaultValue: 5,
    disabled: true,
  },
};

export const Invalid: Story = {
  args: {
    label: "错误",
    defaultValue: 5,
    invalid: true,
  },
};
