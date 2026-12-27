import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Form } from "../index";
import { Input } from "../../input";

describe("Form", () => {
  it("uses the default layout when layout is omitted", () => {
    const { container } = render(<Form>content</Form>);

    expect(container.querySelector("form")).not.toHaveStyle({ display: "flex" });
  });

  it("renders form items in an inline layout", () => {
    const { container: defaultContainer } = render(<Form>content</Form>);
    const { container: inlineContainer } = render(<Form layout="inline">content</Form>);

    expect(inlineContainer.querySelector("form")).toHaveClass("musae-form");
    expect(inlineContainer.querySelector("form")?.className).not.toBe(
      defaultContainer.querySelector("form")?.className,
    );
  });

  it("allows custom styles to override layout styles", () => {
    const { container } = render(
      <Form layout="inline" style={{ display: "grid" }}>
        content
      </Form>,
    );

    expect(container.querySelector("form")).toHaveStyle({ display: "grid" });
  });
});

describe("Form.Item", () => {
  it("replaces supporting text with the error message while invalid", async () => {
    const Demo = () => {
      const form = Form.useForm<{ username: string }>({ defaultValue: { username: "" } });

      return (
        <Form form={form}>
          <Form.Item
            name="username"
            supporting="请输入用户名"
            rules={[{ validate: (value) => (value === "bad" ? "用户名无效" : true) }]}
          >
            <Input label="用户名" />
          </Form.Item>
        </Form>
      );
    };

    render(<Demo />);
    const input = screen.getByRole("textbox");

    expect(screen.getByText("请输入用户名")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "bad" } });
    await waitFor(() => expect(screen.getByText("用户名无效")).toBeInTheDocument());
    expect(screen.queryByText("请输入用户名")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "ok" } });
    await waitFor(() => expect(screen.getByText("请输入用户名")).toBeInTheDocument());
  });
});
