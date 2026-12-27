import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Alert } from "..";

describe("Alert", () => {
  it("renders title and description with a status role by default", () => {
    render(<Alert title="估算说明">结果以银行实际还款计划为准</Alert>);

    const alert = screen.getByRole("status");
    expect(alert).toBeInTheDocument();
    expect(screen.getByText("估算说明")).toBeInTheDocument();
    expect(screen.getByText("结果以银行实际还款计划为准")).toBeInTheDocument();
    expect(alert.querySelector("svg")).toBeInTheDocument();
  });

  it("uses an alert role for error alerts", () => {
    render(<Alert type="error">当前输入有误，结果未更新。</Alert>);

    expect(screen.getByRole("alert")).toHaveTextContent("当前输入有误，结果未更新。");
  });

  it("supports hiding or replacing the icon", () => {
    const { rerender } = render(<Alert icon={false}>无图标</Alert>);
    expect(screen.getByRole("status").querySelector("svg")).not.toBeInTheDocument();

    rerender(<Alert icon={<span data-testid="custom-icon" />}>自定义图标</Alert>);
    expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
  });

  it("calls onClose when the close button is clicked", () => {
    const onClose = jest.fn();
    render(
      <Alert closable onClose={onClose}>
        可关闭
      </Alert>,
    );

    fireEvent.click(screen.getByRole("button"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders an action node", () => {
    render(<Alert action={<button type="button">查看</button>}>带操作</Alert>);

    expect(screen.getByRole("button", { name: "查看" })).toBeInTheDocument();
  });
});
