import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { SegmentedButton } from "..";

const REPAYMENT_OPTIONS = [
  { value: "annuity", label: "等额本息" },
  { value: "linear", label: "等额本金" },
];

describe("SegmentedButton", () => {
  it("renders a labelled group with the selected option pressed", () => {
    render(
      <SegmentedButton
        ariaLabel="还款方式"
        value="annuity"
        options={REPAYMENT_OPTIONS}
        onChange={() => {}}
      />,
    );

    expect(screen.getByRole("group", { name: "还款方式" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "等额本息" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "等额本金" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("selects the first enabled option by default and changes on click when uncontrolled", () => {
    const onChange = jest.fn();
    render(
      <SegmentedButton
        ariaLabel="还款方式"
        options={[{ value: "disabled", label: "禁用", disabled: true }, ...REPAYMENT_OPTIONS]}
        onChange={onChange}
      />,
    );

    const annuity = screen.getByRole("button", { name: "等额本息" });
    const linear = screen.getByRole("button", { name: "等额本金" });
    expect(annuity).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(linear);
    expect(linear).toHaveAttribute("aria-pressed", "true");
    expect(annuity).toHaveAttribute("aria-pressed", "false");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("linear");
  });

  it("keeps the selected option when clicked again in single-select mode", () => {
    const onChange = jest.fn();
    render(
      <SegmentedButton
        ariaLabel="还款方式"
        value="annuity"
        options={REPAYMENT_OPTIONS}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "等额本息" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "等额本息" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("toggles values in multi-select mode", () => {
    const onChange = jest.fn();
    render(
      <SegmentedButton
        ariaLabel="筛选"
        multiple
        defaultValue={["a"]}
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
        onChange={onChange}
      />,
    );

    const a = screen.getByRole("button", { name: "A" });
    const b = screen.getByRole("button", { name: "B" });
    expect(a).toHaveAttribute("aria-pressed", "true");
    expect(b).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(b);
    expect(b).toHaveAttribute("aria-pressed", "true");
    expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);

    fireEvent.click(a);
    expect(a).toHaveAttribute("aria-pressed", "false");
    expect(onChange).toHaveBeenLastCalledWith(["b"]);
  });

  it("disables the whole group or individual options without emitting changes", () => {
    const onChange = jest.fn();
    const { rerender } = render(
      <SegmentedButton
        ariaLabel="还款方式"
        value="annuity"
        options={[
          { value: "linear", label: "等额本金", disabled: true },
          { value: "annuity", label: "等额本息" },
        ]}
        onChange={onChange}
      />,
    );

    const disabledOption = screen.getByRole("button", { name: "等额本金" });
    expect(disabledOption).toBeDisabled();
    fireEvent.click(disabledOption);
    expect(onChange).not.toHaveBeenCalled();

    rerender(
      <SegmentedButton
        ariaLabel="还款方式"
        value="annuity"
        disabled
        options={REPAYMENT_OPTIONS}
        onChange={onChange}
      />,
    );

    expect(screen.getByRole("button", { name: "等额本息" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "等额本金" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "等额本金" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("shows option icons and swaps them for a check icon when selected", () => {
    const options = [
      { value: "list", label: "列表", icon: <span data-testid="icon-list" aria-hidden="true" /> },
      { value: "grid", label: "网格", icon: <span data-testid="icon-grid" aria-hidden="true" /> },
    ];
    const { rerender } = render(
      <SegmentedButton ariaLabel="视图" value="list" options={options} onChange={() => {}} />,
    );

    const listButton = screen.getByRole("button", { name: "列表" });
    const gridButton = screen.getByRole("button", { name: "网格" });
    expect(within(listButton).queryByTestId("icon-list")).not.toBeInTheDocument();
    expect(listButton.querySelector("svg")).toBeInTheDocument();
    expect(within(gridButton).getByTestId("icon-grid")).toBeInTheDocument();
    expect(gridButton.querySelector("svg")).not.toBeInTheDocument();

    rerender(
      <SegmentedButton
        ariaLabel="视图"
        value="list"
        showSelectedIcon={false}
        options={options}
        onChange={() => {}}
      />,
    );
    expect(
      within(screen.getByRole("button", { name: "列表" })).getByTestId("icon-list"),
    ).toBeInTheDocument();
  });

  it("exposes theme color variables for the segments", () => {
    render(
      <SegmentedButton
        ariaLabel="还款方式"
        value="annuity"
        options={REPAYMENT_OPTIONS}
        onChange={() => {}}
      />,
    );

    const group = screen.getByRole("group", { name: "还款方式" });
    expect(group.style.getPropertyValue("--color-secondary-container")).toBeTruthy();
    expect(group.style.getPropertyValue("--color-on-secondary-container")).toBeTruthy();
    expect(group.style.getPropertyValue("--color-outline")).toBeTruthy();
    expect(group.style.getPropertyValue("--color-on-surface")).toBeTruthy();
    expect(group.style.getPropertyValue("--color-primary")).toBeTruthy();
    expect(group.style.getPropertyValue("--color-on-surface-opacity-12")).toBeTruthy();
    expect(group.style.getPropertyValue("--color-on-surface-opacity-38")).toBeTruthy();
  });
});
