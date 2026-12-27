import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import dayjs from "dayjs";
import { Calendar } from "..";

const monthsShort = (dayjs.Ls[dayjs.locale()].months ?? []).map((month) => month.slice(0, 3));

describe("Calendar month mode", () => {
  it("renders twelve month cells with the selected month marked and emits a month start date", () => {
    const onClick = jest.fn();
    render(<Calendar mode="month" value={dayjs("2026-12-15")} onClick={onClick} />);

    const january = screen.getByText(monthsShort[0]);
    const december = screen.getByText(monthsShort[11]);

    expect(january.closest("td")).toHaveAttribute("aria-selected", "false");
    expect(december.closest("td")).toHaveAttribute("aria-selected", "true");

    fireEvent.click(january);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0].format("YYYY-MM-DD")).toBe("2026-01-01");
  });

  it("navigates year by year in month mode", () => {
    const onClick = jest.fn();
    const { container } = render(
      <Calendar mode="month" value={dayjs("2026-12-15")} onClick={onClick} />,
    );
    const headerButtons = container.querySelectorAll("header button");

    fireEvent.click(headerButtons[headerButtons.length - 1]);
    expect(screen.getByRole("button", { name: "2027" })).toBeInTheDocument();

    fireEvent.click(screen.getByText(monthsShort[0]));
    expect(onClick.mock.calls[0][0].format("YYYY-MM-DD")).toBe("2027-01-01");
  });

  it("switches to a year grid from the heading and back after picking a year", () => {
    const { container } = render(
      <Calendar mode="month" value={dayjs("2026-12-15")} onClick={() => {}} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "2026" }));
    expect(screen.getByRole("button", { name: "2024" })).toBeInTheDocument();
    expect(container.querySelectorAll("tbody tr")).toHaveLength(4);

    fireEvent.click(screen.getByRole("button", { name: "2024" }));
    expect(screen.getByRole("button", { name: "2024" })).toBeInTheDocument();
    expect(screen.getByText(monthsShort[0])).toBeInTheDocument();
  });

  it("disables months rejected by disabledDate", () => {
    render(
      <Calendar
        mode="month"
        value={dayjs("2026-06-01")}
        onClick={() => {}}
        disabledDate={(date) => date.month() === 1}
      />,
    );

    expect(screen.getByText(monthsShort[1])).toBeDisabled();
    expect(screen.getByText(monthsShort[0])).toBeEnabled();
  });
});
