import React, { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Form } from "../../form";
import { NumberInput } from "..";

const getInput = () => screen.getByRole("spinbutton") as HTMLInputElement;

describe("NumberInput", () => {
  it("renders controlled, uncontrolled and empty values", () => {
    const { rerender } = render(<NumberInput value={12.5} onChange={() => {}} />);
    expect(getInput()).toHaveValue("12.5");

    rerender(<NumberInput value={20} onChange={() => {}} />);
    expect(getInput()).toHaveValue("20");

    rerender(<NumberInput key="uncontrolled" defaultValue={7} />);
    expect(getInput()).toHaveValue("7");

    rerender(<NumberInput key="empty" value={null} onChange={() => {}} />);
    expect(getInput()).toHaveValue("");
  });

  it("emits parsed numbers with input details while typing", () => {
    const onChange = jest.fn();
    render(<NumberInput label="数量" onChange={onChange} />);
    const input = screen.getByLabelText("数量");

    fireEvent.change(input, { target: { value: "12" } });
    expect(onChange).toHaveBeenLastCalledWith(12, { inputValue: "12", reason: "input" });
    expect(input).toHaveValue("12");

    fireEvent.change(input, { target: { value: "12." } });
    expect(input).toHaveValue("12.");
    expect(onChange).toHaveBeenCalledTimes(1);

    fireEvent.change(input, { target: { value: "12.5" } });
    expect(onChange).toHaveBeenLastCalledWith(12.5, { inputValue: "12.5", reason: "input" });
    expect(input).toHaveValue("12.5");
  });

  it("emits null when cleared and reverts invalid intermediate text on blur", () => {
    const onChange = jest.fn();
    render(<NumberInput defaultValue={5} onChange={onChange} />);
    const input = getInput();

    fireEvent.change(input, { target: { value: "-" } });
    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("-");

    fireEvent.blur(input);
    expect(input).toHaveValue("5");
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith(null, { inputValue: "", reason: "clear" });
    fireEvent.blur(input);
    expect(input).toHaveValue("");
  });

  it("clamps out-of-range values to min and max on blur", () => {
    const onChange = jest.fn();
    render(<NumberInput defaultValue={5} min={0} max={12} precision={0} onChange={onChange} />);
    const input = getInput();

    fireEvent.change(input, { target: { value: "15" } });
    expect(onChange).toHaveBeenLastCalledWith(15, { inputValue: "15", reason: "input" });

    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(12, { inputValue: "12", reason: "blur" });
    expect(input).toHaveValue("12");

    fireEvent.change(input, { target: { value: "-3" } });
    expect(onChange).toHaveBeenLastCalledWith(-3, { inputValue: "-3", reason: "input" });

    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(0, { inputValue: "0", reason: "blur" });
    expect(input).toHaveValue("0");
  });

  it("rejects decimals when precision is 0 or decimals are disabled", () => {
    const onChange = jest.fn();
    const { rerender } = render(<NumberInput defaultValue={1} precision={0} onChange={onChange} />);

    fireEvent.change(getInput(), { target: { value: "1.5" } });
    expect(getInput()).toHaveValue("1");
    expect(onChange).not.toHaveBeenCalled();

    rerender(<NumberInput defaultValue={1} allowDecimal={false} onChange={onChange} />);
    fireEvent.change(getInput(), { target: { value: "2.5" } });
    expect(getInput()).toHaveValue("1");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("restricts fractional digits to precision", () => {
    const onChange = jest.fn();
    render(<NumberInput defaultValue={0} precision={2} onChange={onChange} />);
    const input = getInput();

    fireEvent.change(input, { target: { value: "1.23" } });
    expect(input).toHaveValue("1.23");
    expect(onChange).toHaveBeenLastCalledWith(1.23, { inputValue: "1.23", reason: "input" });

    fireEvent.change(input, { target: { value: "1.234" } });
    expect(input).toHaveValue("1.23");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("disallows negative input and clamps negative values to zero when allowNegative is false", () => {
    const onChange = jest.fn();
    const { rerender } = render(
      <NumberInput defaultValue={5} allowNegative={false} onChange={onChange} />,
    );

    fireEvent.change(getInput(), { target: { value: "-" } });
    expect(getInput()).toHaveValue("5");
    expect(onChange).not.toHaveBeenCalled();

    rerender(
      <NumberInput
        key="negative"
        defaultValue={-5}
        min={-10}
        max={10}
        allowNegative={false}
        onChange={onChange}
      />,
    );
    fireEvent.blur(getInput());
    expect(onChange).toHaveBeenLastCalledWith(0, { inputValue: "0", reason: "blur" });
    expect(getInput()).toHaveValue("0");
  });

  it("steps with keyboard arrows, rounds floating errors and clamps at bounds", () => {
    const onChange = jest.fn();
    const { rerender } = render(
      <NumberInput defaultValue={10} min={0} max={12} step={2} onChange={onChange} />,
    );

    fireEvent.focus(getInput());
    fireEvent.keyDown(getInput(), { key: "ArrowUp" });
    expect(getInput()).toHaveValue("12");
    expect(onChange).toHaveBeenLastCalledWith(12, { inputValue: "12", reason: "step" });

    fireEvent.keyDown(getInput(), { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(getInput(), { key: "ArrowDown" });
    expect(getInput()).toHaveValue("10");
    expect(onChange).toHaveBeenLastCalledWith(10, { inputValue: "10", reason: "step" });

    rerender(
      <NumberInput key="decimal" defaultValue={0.1} step={0.1} min={0} onChange={onChange} />,
    );
    fireEvent.keyDown(getInput(), { key: "ArrowUp" });
    expect(getInput()).toHaveValue("0.2");

    rerender(<NumberInput key="empty" defaultValue={null} min={0} max={12} onChange={onChange} />);
    fireEvent.keyDown(getInput(), { key: "ArrowUp" });
    expect(getInput()).toHaveValue("1");
  });

  it("supports formatter and parser", () => {
    const onChange = jest.fn();
    const { rerender } = render(
      <NumberInput
        defaultValue={100}
        formatter={(value) => `¥${value}`}
        parser={(display) => display.replace(/^¥/, "")}
        onChange={onChange}
      />,
    );
    const input = getInput();
    expect(input).toHaveValue("¥100");

    fireEvent.change(input, { target: { value: "¥250" } });
    expect(input).toHaveValue("¥250");
    expect(onChange).toHaveBeenLastCalledWith(250, { inputValue: "250", reason: "input" });

    rerender(
      <NumberInput
        key="typing"
        defaultValue={100}
        formatter={(value, info) => (info.userTyping ? value : `¥${value}`)}
      />,
    );
    const typingInput = getInput();
    expect(typingInput).toHaveValue("¥100");
    fireEvent.focus(typingInput);
    expect(typingInput).toHaveValue("100");
    fireEvent.blur(typingInput);
    expect(typingInput).toHaveValue("¥100");
  });

  it("steps with the mouse wheel only when wheel is enabled and focused", () => {
    const onChange = jest.fn();
    const { rerender } = render(
      <NumberInput wheel min={0} max={10} defaultValue={5} onChange={onChange} />,
    );

    fireEvent.focus(getInput());
    fireEvent.wheel(getInput(), { deltaY: -100 });
    expect(getInput()).toHaveValue("6");
    expect(onChange).toHaveBeenLastCalledWith(6, { inputValue: "6", reason: "step" });

    fireEvent.wheel(getInput(), { deltaY: 100 });
    expect(getInput()).toHaveValue("5");

    rerender(<NumberInput key="no-wheel" defaultValue={5} min={0} max={10} onChange={onChange} />);
    fireEvent.focus(getInput());
    fireEvent.wheel(getInput(), { deltaY: -100 });
    expect(getInput()).toHaveValue("5");
  });

  it("exposes spinbutton aria attributes and forwards invalid state", () => {
    render(
      <NumberInput
        label="月数"
        min={0}
        max={12}
        precision={0}
        value={5}
        invalid
        onChange={() => {}}
      />,
    );
    const input = getInput();

    expect(input).toHaveAttribute("aria-valuemin", "0");
    expect(input).toHaveAttribute("aria-valuemax", "12");
    expect(input).toHaveAttribute("aria-valuenow", "5");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("inputmode", "numeric");
  });

  it("preserves intermediate typing when a controlled parent echoes the parsed value", () => {
    const Demo = () => {
      const [value, setValue] = useState<number | null>(0);
      return <NumberInput value={value} onChange={(next) => setValue(next)} />;
    };
    render(<Demo />);
    const input = getInput();

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "1." } });
    expect(input).toHaveValue("1.");
    fireEvent.change(input, { target: { value: "1.5" } });
    expect(input).toHaveValue("1.5");
    expect(input).toHaveAttribute("aria-valuenow", "1.5");
  });

  it("ignores interactions while disabled or readOnly", () => {
    const onChange = jest.fn();
    const { rerender } = render(<NumberInput disabled defaultValue={5} onChange={onChange} />);

    fireEvent.change(getInput(), { target: { value: "6" } });
    fireEvent.keyDown(getInput(), { key: "ArrowUp" });
    expect(getInput()).toHaveValue("5");
    expect(onChange).not.toHaveBeenCalled();

    rerender(<NumberInput readOnly defaultValue={5} onChange={onChange} />);
    fireEvent.change(getInput(), { target: { value: "6" } });
    fireEvent.keyDown(getInput(), { key: "ArrowUp" });
    expect(getInput()).toHaveValue("5");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("integrates with musae Form.Item", async () => {
    const Demo = () => {
      const form = Form.useForm<{ months: number | null }>({ defaultValue: { months: 0 } });
      return (
        <Form form={form}>
          <Form.Item
            name="months"
            rules={[
              {
                validate: (value) =>
                  typeof value === "number" && value >= 0 && value <= 12 ? true : "月份无效",
              },
            ]}
          >
            <NumberInput label="月数" />
          </Form.Item>
        </Form>
      );
    };

    render(<Demo />);
    const input = screen.getByLabelText("月数");

    fireEvent.change(input, { target: { value: "13" } });
    await waitFor(() => expect(screen.getByText("月份无效")).toBeInTheDocument());

    fireEvent.change(input, { target: { value: "5" } });
    await waitFor(() => expect(screen.queryByText("月份无效")).not.toBeInTheDocument());
  });
});
