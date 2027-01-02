import styles from "./styles";
import React, { forwardRef, useImperativeHandle, useState } from "react";
import {
  useDateCells,
  useHeadCells,
  useFocusedAt,
  useMonthCells,
  useValue,
  useYearCells,
} from "./hooks";
import type { CalendarProps, CalendarRef } from "../../types/calendar";
import {
  IconKeyboardDoubleArrowLeft,
  IconKeyboardDoubleArrowRight,
  IconKeyboardArrowLeft,
  IconKeyboardArrowRight,
} from "../icon/icons";
import { useClassNames } from "../../hooks/use-class-names";
import { props as $props } from "@stylexjs/stylex";
import { stringify } from "@aiszlab/relax/class-name";
import { useEvent } from "@aiszlab/relax";
import { useTheme } from "../theme";
import { IconButton } from "../icon-button";
import { Button } from "../button";
import { CLASS_NAMES } from "./context";
import { $body, $label } from "../theme/theme";

const YEAR_PAGE_SIZE = 12;

type MonthView = "month" | "year";

const Calendar = forwardRef<CalendarRef, CalendarProps>(
  ({ className, style, value, disabledDate, onClick: _onClick, mode = "date" }, ref) => {
    const classNames = useClassNames(CLASS_NAMES);
    const { timespan, onClick } = useValue({ onClick: _onClick, value });
    const {
      focusedAt,
      addYear,
      addMonth,
      subtractYear,
      subtractMonth,
      setYear,
      reset: resetFocusedAt,
    } = useFocusedAt({
      focusedAt: timespan.to ?? timespan.from,
    });
    const [view, setView] = useState<MonthView>("month");
    const [yearPageStart, setYearPageStart] = useState(
      () => Math.floor(focusedAt.year() / YEAR_PAGE_SIZE) * YEAR_PAGE_SIZE,
    );

    const dateCells = useDateCells({ timespan, focusedAt, onClick, disabledDate, classNames });
    const headCells = useHeadCells({ classNames });
    const monthCells = useMonthCells({
      focusedAt,
      value: timespan.from,
      onClick,
      disabledDate,
      classNames,
    });
    const yearCells = useYearCells({
      yearPageStart,
      value: timespan.from,
      onSelect: useEvent((year: number) => {
        setYear(year);
        setView("month");
      }),
      classNames,
    });
    const theme = useTheme();

    const openYearView = useEvent(() => {
      setYearPageStart(Math.floor(focusedAt.year() / YEAR_PAGE_SIZE) * YEAR_PAGE_SIZE);
      setView("year");
    });

    const styled = {
      calendar: $props(styles.calendar.base),
      header: $props($label.large, styles.calendar.header),
      heading: $props(styles.calendar.heading, $body.medium),
      body: $props(styles.calendar.body),
    };

    useImperativeHandle(ref, () => {
      return {
        reset: () => {
          resetFocusedAt();
          setView("month");
        },
      };
    });

    const renderHeader = () => {
      if (mode === "month") {
        if (view === "year") {
          return (
            <>
              <IconButton
                variant="text"
                size="small"
                onClick={() => setYearPageStart((prev) => prev - YEAR_PAGE_SIZE)}
              >
                <IconKeyboardDoubleArrowLeft />
              </IconButton>

              <span
                className={stringify(classNames.heading, styled.heading.className)}
                style={styled.heading.style}
              >
                {yearPageStart} - {yearPageStart + YEAR_PAGE_SIZE - 1}
              </span>

              <IconButton
                variant="text"
                size="small"
                onClick={() => setYearPageStart((prev) => prev + YEAR_PAGE_SIZE)}
              >
                <IconKeyboardDoubleArrowRight />
              </IconButton>
            </>
          );
        }

        return (
          <>
            <IconButton variant="text" onClick={subtractYear} size="small">
              <IconKeyboardArrowLeft />
            </IconButton>

            <div
              className={stringify(classNames.heading, styled.heading.className)}
              style={styled.heading.style}
            >
              <Button variant="text" size="small" color="secondary" onClick={openYearView}>
                {focusedAt.format("YYYY")}
              </Button>
            </div>

            <IconButton variant="text" onClick={addYear} size="small">
              <IconKeyboardArrowRight />
            </IconButton>
          </>
        );
      }

      return (
        <>
          <IconButton variant="text" onClick={subtractYear} size="small">
            <IconKeyboardDoubleArrowLeft />
          </IconButton>

          <IconButton variant="text" onClick={subtractMonth} size="small">
            <IconKeyboardArrowLeft />
          </IconButton>

          <span
            className={stringify(classNames.heading, styled.heading.className)}
            style={styled.heading.style}
          >
            {focusedAt.format("YYYY-MM")}
          </span>

          <IconButton variant="text" onClick={addMonth} size="small">
            <IconKeyboardArrowRight />
          </IconButton>

          <IconButton variant="text" onClick={addYear} size="small">
            <IconKeyboardDoubleArrowRight />
          </IconButton>
        </>
      );
    };

    const renderBody = () => {
      if (mode === "month") {
        return (
          <table className={styled.body.className} style={styled.body.style}>
            <tbody>{view === "year" ? yearCells : monthCells}</tbody>
          </table>
        );
      }

      return (
        <table className={styled.body.className} style={styled.body.style}>
          <thead>
            <tr>{headCells}</tr>
          </thead>
          <tbody>{dateCells}</tbody>
        </table>
      );
    };

    return (
      <div
        className={stringify(classNames.calendar, styled.calendar.className, className)}
        style={{
          ...styled.calendar.style,
          ...style,
          "--color-on-surface-variant": theme.colors["on-surface-variant"],
        }}
      >
        <header
          className={stringify(classNames.header, styled.header.className)}
          style={styled.header.style}
        >
          {renderHeader()}
        </header>

        {renderBody()}
      </div>
    );
  },
);

export default Calendar;
