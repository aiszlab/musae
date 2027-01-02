import type { Meta, StoryObj } from "@storybook/react-vite";
import React, { useState, type Key } from "react";
import { SegmentedButton } from "../dist";
import IconViewList from "../dist/components/icon/icons/action/view-list";
import IconViewModule from "../dist/components/icon/icons/action/view-module";
import IconList from "../dist/components/icon/icons/action/list";

const meta: Meta = {
  title: "segmented-button",
  parameters: {},
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

const REPAYMENT_OPTIONS = [
  { value: "annuity", label: "等额本息" },
  { value: "linear", label: "等额本金" },
];

export const Normal: Story = {
  render: () => {
    const [value, setValue] = useState<Key>("annuity");
    return (
      <SegmentedButton
        ariaLabel="还款方式"
        value={value}
        options={REPAYMENT_OPTIONS}
        onChange={setValue}
      />
    );
  },
};

export const WithIcon: Story = {
  render: () => {
    const [value, setValue] = useState<Key>("list");
    return (
      <SegmentedButton
        ariaLabel="视图"
        value={value}
        options={[
          { value: "list", label: "列表", icon: <IconViewList /> },
          { value: "grid", label: "网格", icon: <IconViewModule /> },
          { value: "plain", label: "摘要" },
        ]}
        onChange={setValue}
      />
    );
  },
};

export const Multiple: Story = {
  render: () => {
    const [value, setValue] = useState<Key[]>(["list"]);
    return (
      <SegmentedButton
        ariaLabel="筛选"
        multiple
        value={value}
        options={[
          { value: "list", label: "列表", icon: <IconList /> },
          { value: "grid", label: "网格", icon: <IconViewModule /> },
        ]}
        onChange={setValue}
      />
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <SegmentedButton
      ariaLabel="还款方式"
      value="annuity"
      disabled
      options={REPAYMENT_OPTIONS}
      onChange={() => {}}
    />
  ),
};
