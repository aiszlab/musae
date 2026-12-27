import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import dayjs from "dayjs";
import { DatePicker } from "..";

const monthsShort = (dayjs.Ls[dayjs.locale()].months ?? []).map((month) => month.slice(0, 3));

describe("DatePicker", () => {
  it("renders a labelled month picker formatted as YYYY-MM and emits the picked month", async () => {
    const onChange = jest.fn();
    render(
      <DatePicker
        picker="month"
        label="起贷年月"
        value={dayjs("2026-12-15")}
        onChange={onChange}
      />,
    );

    const input = screen.getByLabelText("起贷年月");
    expect(input).toHaveValue("2026-12");

    fireEvent.click(input);
    await waitFor(() => expect(screen.getByText(monthsShort[0])).toBeInTheDocument());

    fireEvent.click(screen.getByText(monthsShort[0]));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].format("YYYY-MM-DD")).toBe("2026-01-01");
  });

  it("renders dates as YYYY-MM-DD by default and supports a custom format", () => {
    const { rerender } = render(<DatePicker value={dayjs("2026-12-15")} />);
    expect(screen.getByRole("textbox")).toHaveValue("2026-12-15");

    rerender(<DatePicker value={dayjs("2026-12-15")} format="YYYY/MM/DD" />);
    expect(screen.getByRole("textbox")).toHaveValue("2026/12/15");
  });

  it("keeps the day calendar by default", async () => {
    render(<DatePicker value={dayjs("2026-12-15")} />);
    fireEvent.click(screen.getByRole("textbox"));

    await waitFor(() => expect(screen.getByText("15")).toBeInTheDocument());
    expect(screen.queryByText(monthsShort[0])).not.toBeInTheDocument();
  });
});
