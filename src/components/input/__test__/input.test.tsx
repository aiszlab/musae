import "@testing-library/jest-dom";
import { render } from "@testing-library/react";
import React from "react";
import { Input } from "..";

describe("input element padding", () => {
  test("uses the default inline padding without leading or trailing", () => {
    const { container } = render(<Input />);
    const input = container.querySelector("input")!;

    expect(input).toHaveClass("styles__input.base");
    expect(input).not.toHaveClass("styles__input.hasLeading", "styles__input.hasTrailing");
  });

  test("widens the start padding when leading is provided", () => {
    const { container } = render(<Input leading={<span>L</span>} />);
    const input = container.querySelector("input")!;

    expect(input).toHaveClass("styles__input.hasLeading");
    expect(input).not.toHaveClass("styles__input.hasTrailing");
  });

  test("widens the end padding when trailing is provided", () => {
    const { container } = render(<Input trailing={<span>T</span>} />);
    const input = container.querySelector("input")!;

    expect(input).toHaveClass("styles__input.hasTrailing");
    expect(input).not.toHaveClass("styles__input.hasLeading");
  });

  test("widens both sides when leading and trailing are provided", () => {
    const { container } = render(<Input leading={<span>L</span>} trailing={<span>T</span>} />);
    const input = container.querySelector("input")!;

    expect(input).toHaveClass("styles__input.hasLeading", "styles__input.hasTrailing");
  });
});

describe("leading and trailing wrappers", () => {
  test("wraps leading in a positioned container", () => {
    const { container } = render(<Input leading={<span>L</span>} />);
    const wrapper = container.getElementsByClassName("styles__leading.base")[0];

    expect(wrapper).toBeInTheDocument();
    expect(wrapper).toHaveTextContent("L");
  });

  test("wraps trailing in a positioned container", () => {
    const { container } = render(<Input trailing={<span>T</span>} />);
    const wrapper = container.getElementsByClassName("styles__trailing.base")[0];

    expect(wrapper).toBeInTheDocument();
    expect(wrapper).toHaveTextContent("T");
  });

  test("omits the wrappers when leading and trailing are not provided", () => {
    const { container } = render(<Input />);

    expect(container.getElementsByClassName("styles__leading.base")).toHaveLength(0);
    expect(container.getElementsByClassName("styles__trailing.base")).toHaveLength(0);
  });
});

describe("floating label", () => {
  test("floats the label and opens the notch when the input has a value", () => {
    const { container } = render(
      <Input label="起贷年月" value="2026-12" readOnly onChange={() => {}} />,
    );

    expect(container.querySelector("label")).toHaveClass("styles__floatingLabel.placeholder");
    expect(container.querySelector(".musae-notched-outline__notch")).toHaveClass(
      "styles__outlineNotch.withLabelAndPlaceholder",
    );
  });

  test("keeps the label resting when the input is empty", () => {
    const { container } = render(<Input label="起贷年月" value="" onChange={() => {}} />);

    expect(container.querySelector("label")).not.toHaveClass("styles__floatingLabel.placeholder");
  });
});

describe("invalid state", () => {
  test("applies the error color to the outline without a label", () => {
    const { container, getByRole } = render(<Input invalid />);

    expect(getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    expect(container.querySelector(".musae-notched-outline__leading")).toHaveClass(
      "styles__outlineLeading.invalid",
    );
    expect(container.querySelector(".musae-notched-outline__notch")).toHaveClass(
      "styles__outlineNotch.invalid",
    );
    expect(container.querySelector(".musae-notched-outline__trailing")).toHaveClass(
      "styles__outlineTrailing.invalid",
    );
  });

  test("applies the error color to outline segments and label when labeled", () => {
    const { container } = render(<Input invalid label="Email" placeholder="name@example.com" />);
    const inputor = container.querySelector(".musae-input__inputor")!;

    expect(inputor.querySelector(".musae-notched-outline__leading")).toHaveClass(
      "styles__outlineLeading.invalid",
    );
    expect(inputor.querySelector(".musae-notched-outline__notch")).toHaveClass(
      "styles__outlineNotch.invalid",
      "styles__outlineNotch.withLabelAndPlaceholder",
    );
    expect(inputor.querySelector(".musae-notched-outline__trailing")).toHaveClass(
      "styles__outlineTrailing.invalid",
    );
    expect(inputor.querySelector("label")).toHaveClass("styles__floatingLabel.invalid");
  });

  test("applies the error color to leading and trailing content when invalid", () => {
    const { container } = render(
      <Input invalid leading={<span>L</span>} trailing={<span>T</span>} />,
    );

    expect(container.getElementsByClassName("styles__leading.base")[0]).toHaveClass(
      "styles__leading.invalid",
    );
    expect(container.getElementsByClassName("styles__trailing.base")[0]).toHaveClass(
      "styles__trailing.invalid",
    );
  });
});

describe("M3 states", () => {
  test("uses body large typography on the root", () => {
    const { container } = render(<Input />);
    const inputor = container.querySelector(".musae-input__inputor")!;

    expect(inputor).toHaveClass("styles__root.base", "theme__body.large");
    expect(inputor).not.toHaveClass("theme__body.medium");
  });

  test("applies hover styles to outline and label for valid inputs", () => {
    const { container } = render(<Input label="Email" />);

    expect(container.querySelector(".musae-notched-outline__leading")).toHaveClass(
      "styles__outlineLeading.hover",
    );
    expect(container.querySelector(".musae-notched-outline__notch")).toHaveClass(
      "styles__outlineNotch.hover",
    );
    expect(container.querySelector(".musae-notched-outline__trailing")).toHaveClass(
      "styles__outlineTrailing.hover",
    );
  });

  test("applies error hover styles instead of normal hover while invalid", () => {
    const { container } = render(<Input invalid label="Email" />);

    expect(container.querySelector(".musae-notched-outline__leading")).toHaveClass(
      "styles__outlineLeading.invalidHover",
    );
    expect(container.querySelector(".musae-notched-outline__leading")).not.toHaveClass(
      "styles__outlineLeading.hover",
    );
    expect(container.querySelector(".musae-notched-outline__notch")).toHaveClass(
      "styles__outlineNotch.invalidHover",
    );
    expect(container.querySelector("label")).toHaveClass("styles__floatingLabel.invalidHover");
  });

  test("dims leading and trailing content when disabled", () => {
    const { container } = render(
      <Input disabled leading={<span>L</span>} trailing={<span>T</span>} />,
    );

    expect(container.getElementsByClassName("styles__leading.base")[0]).toHaveClass(
      "styles__leading.disabled",
    );
    expect(container.getElementsByClassName("styles__trailing.base")[0]).toHaveClass(
      "styles__trailing.disabled",
    );
  });
});
