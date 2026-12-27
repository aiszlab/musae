import type { Meta, StoryObj } from "@storybook/react-vite";
import { DatePicker } from "../dist";
import dayjs, { type Dayjs } from "dayjs";
import React, { useState } from "react";

const meta: Meta = {
  title: "date-picker",
  parameters: {},
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

/** 按日选择 */
export const Normal: Story = {
  render: () => {
    const [value, setValue] = useState<Dayjs>(dayjs("2026-12-15"));

    return <DatePicker label="日期" value={value} onChange={setValue} />;
  },
};

/** 按月选择 */
export const Month: Story = {
  render: () => {
    const [value, setValue] = useState<Dayjs>(dayjs("2026-12-01"));

    return <DatePicker picker="month" label="起贷年月" value={value} onChange={setValue} />;
  },
};

/** 自定义展示格式 */
export const CustomFormat: Story = {
  render: () => {
    const [value, setValue] = useState<Dayjs>(dayjs("2026-12-01"));

    return (
      <DatePicker
        picker="month"
        label="起贷年月"
        format="YYYY 年 MM 月"
        value={value}
        onChange={setValue}
      />
    );
  },
};
