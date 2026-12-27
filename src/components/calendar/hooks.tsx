import styles from "./styles";
import dayjs, { type Dayjs } from "dayjs";
import React, { type ReactNode, useCallback, useMemo, useState } from "react";
import { toArray } from "@aiszlab/relax";
import { Timespan } from "../../utils/timespan";
import { stringify } from "@aiszlab/relax/class-name";
import type { CalendarProps } from "../../types/calendar";
import { props as $props } from "@stylexjs/stylex";
import { positions } from "../theme/tokens.stylex";
import { IconButton } from "../icon-button";
import { Button } from "../button";
import type { CLASS_NAMES } from "./context";
import { Partialable } from "@aiszlab/relax/types";
import { $body } from "../theme/theme";
import { useThemeColorVars } from "../../hooks/use-theme-color-vars";

/**
 * @description
 * head cells
 */
export const useHeadCells = ({ classNames }: { classNames: typeof CLASS_NAMES }) => {
  const _themeColorVars = useThemeColorVars(["on-surface-variant"]);

  return useMemo(() => {
    const styled = $props(styles.hooks.cell, styles.hooks.header, $body.medium);

    return dayjs.Ls[dayjs.locale()].weekdays?.map((weekday, index) => (
      <th
        key={index}
        className={stringify(classNames.headCell, styled.className)}
        style={{
          ...styled.style,
          ..._themeColorVars,
        }}
      >
        {weekday.charAt(0)}
      </th>
    ));
  }, [classNames, _themeColorVars]);
};

/**
 * @description
 * dates
 */
export const useDateCells = ({
  timespan,
  focusedAt,
  onClick,
  disabledDate,
  classNames,
}: {
  timespan: Timespan;
  focusedAt: Dayjs;
  onClick: Required<CalendarProps>["onClick"];
  disabledDate?: CalendarProps["disabledDate"];
  classNames: typeof CLASS_NAMES;
}) => {
  const _themeColorVars = useThemeColorVars(["secondary-container"]);

  return useMemo(() => {
    const start = focusedAt.startOf("month");
    const from = start.startOf("week");
    const end = focusedAt.endOf("month");
    const to = end.endOf("week");
    const gap = to.diff(from, "d") + 1;

    const dateCells = Array.from(new Array(gap).keys()).reduce<ReactNode[][]>(
      (prev, _, index) => {
        if (prev.at(prev.length - 1)!.length === 7) prev.push([]);

        const currentAt = from.add(index, "d");
        const formatted = currentAt.format("YYYY-MM-DD");

        const isFrom = timespan.isFrom(currentAt);
        const isTo = timespan.isTo(currentAt);
        const isBetween = timespan.isBetween(currentAt);
        const isHidden = currentAt.isBefore(start, "d") || currentAt.isAfter(end, "d");
        const isDisabled = isHidden || !!disabledDate?.(currentAt);
        const isSelected = isFrom || isTo;

        const styled = {
          cell: $props(
            styles.hooks.cell,
            styles.hooks.date,
            isHidden && styles.hooks.hidden,
            isBetween && styles.hooks.range,
            isFrom && timespan.isRange && styles.hooks.from,
            isTo && timespan.isRange && styles.hooks.to,
            $body.large,
          ),
          trigger: $props(styles.hooks.trigger),
        };

        prev.at(prev.length - 1)?.push(
          <td
            title={formatted}
            key={formatted}
            className={stringify(
              classNames.dateCell,
              {
                [classNames.dateCellSelected]: isSelected,
                [classNames.dateCellInRange]: !!timespan.isRange && isBetween,
                [classNames.dateCellRangeFrom]: !!timespan.isRange && isFrom,
                [classNames.dateCellRangeTo]: !!timespan.isRange && isTo,
              },
              styled.cell.className,
            )}
            style={{
              ...styled.cell.style,
              ..._themeColorVars,
            }}
            aria-selected={isSelected}
            aria-hidden={isHidden}
          >
            <IconButton
              variant={isSelected ? "filled" : "text"}
              size="small"
              color={isSelected ? "primary" : "secondary"}
              disabled={isDisabled}
              className={stringify(classNames.date, styled.trigger.className)}
              style={styled.trigger.style}
              onClick={() => {
                onClick(currentAt);
              }}
            >
              {currentAt.date()}
            </IconButton>
          </td>,
        );

        return prev;
      },
      [[]],
    );

    return dateCells.map((cells, index) => {
      return <tr key={index}>{cells}</tr>;
    });
  }, [focusedAt, timespan, classNames, onClick, disabledDate, _themeColorVars]);
};

/**
 * @description
 * month short labels following the current dayjs locale
 */
export const useMonths = () => {
  return useMemo(() => {
    const months = dayjs.Ls[dayjs.locale()].months ?? [];
    return months.map((month) => month.slice(0, 3));
  }, []);
};

/**
 * @description
 * month cells
 */
export const useMonthCells = ({
  focusedAt,
  value,
  onClick,
  disabledDate,
  classNames,
}: {
  focusedAt: Dayjs;
  value?: Dayjs;
  onClick: (value: Dayjs) => void;
  disabledDate?: CalendarProps["disabledDate"];
  classNames: typeof CLASS_NAMES;
}) => {
  const months = useMonths();

  return useMemo(() => {
    const rows: ReactNode[][] = [];
    const yearStart = focusedAt.startOf("year");

    for (let index = 0; index < 12; index++) {
      const month = yearStart.month(index);
      const isSelected = !!value?.isSame(month, "month");
      const isDisabled = !!disabledDate?.(month);

      const styled = {
        cell: $props(styles.grid.cell),
        trigger: $props(styles.grid.trigger),
      };

      if (index % 3 === 0) rows.push([]);
      rows.at(-1)!.push(
        <td
          key={index}
          className={stringify(classNames.monthCell, styled.cell.className)}
          style={styled.cell.style}
          aria-selected={isSelected}
        >
          <Button
            variant={isSelected ? "filled" : "text"}
            color={isSelected ? "primary" : "secondary"}
            size="small"
            disabled={isDisabled}
            className={stringify(classNames.month, styled.trigger.className)}
            style={styled.trigger.style}
            onClick={() => onClick(month)}
          >
            {months[index] ?? String(index + 1)}
          </Button>
        </td>,
      );
    }

    return rows.map((cells, index) => <tr key={index}>{cells}</tr>);
  }, [focusedAt, value, onClick, disabledDate, classNames, months]);
};

/**
 * @description
 * year cells
 */
export const useYearCells = ({
  yearPageStart,
  value,
  onSelect,
  classNames,
}: {
  yearPageStart: number;
  value?: Dayjs;
  onSelect: (year: number) => void;
  classNames: typeof CLASS_NAMES;
}) => {
  return useMemo(() => {
    const rows: ReactNode[][] = [];

    for (let index = 0; index < 12; index++) {
      const year = yearPageStart + index;
      const isSelected = value?.year() === year;

      const styled = {
        cell: $props(styles.grid.cell),
        trigger: $props(styles.grid.trigger),
      };

      if (index % 3 === 0) rows.push([]);
      rows.at(-1)!.push(
        <td
          key={year}
          className={stringify(classNames.yearCell, styled.cell.className)}
          style={styled.cell.style}
          aria-selected={isSelected}
        >
          <Button
            variant={isSelected ? "filled" : "text"}
            color={isSelected ? "primary" : "secondary"}
            size="small"
            className={stringify(classNames.year, styled.trigger.className)}
            style={styled.trigger.style}
            onClick={() => onSelect(year)}
          >
            {year}
          </Button>
        </td>,
      );
    }

    return rows.map((cells, index) => <tr key={index}>{cells}</tr>);
  }, [yearPageStart, value, onSelect, classNames]);
};

/**
 * @description
 * time span
 */
export const useValue = ({
  onClick: _click,
  value,
}: {
  value: CalendarProps["value"];
  onClick: CalendarProps["onClick"];
}) => {
  // change handler
  const onClick = useCallback(
    (_value: Dayjs) => {
      _click?.(_value);
    },
    [_click],
  );

  // time span
  const timespan = useMemo(() => {
    const [from, to] = toArray(value);
    return new Timespan({ from, to });
  }, [value]);

  return {
    timespan,
    onClick,
  };
};

/**
 * @description
 * point at
 */
export const useFocusedAt = ({
  focusedAt: _focusedAt = dayjs(),
}: {
  focusedAt: Partialable<Dayjs>;
}) => {
  const [focusedAt, setFocusedAt] = useState(_focusedAt);

  const addYear = useCallback(() => {
    setFocusedAt((prev) => prev.add(1, "year"));
  }, [setFocusedAt]);

  const subtractYear = useCallback(() => {
    setFocusedAt((prev) => prev.subtract(1, "year"));
  }, [setFocusedAt]);

  const addMonth = useCallback(() => {
    setFocusedAt((prev) => prev.add(1, "month"));
  }, [setFocusedAt]);

  const subtractMonth = useCallback(() => {
    setFocusedAt((prev) => prev.subtract(1, "month"));
  }, [setFocusedAt]);

  const setYear = useCallback(
    (year: number) => {
      setFocusedAt((prev) => prev.year(year));
    },
    [setFocusedAt],
  );

  const reset = useCallback(() => {
    setFocusedAt(_focusedAt ?? dayjs());
  }, [_focusedAt]);

  return {
    focusedAt,
    addMonth,
    subtractMonth,
    addYear,
    subtractYear,
    setYear,
    reset,
  };
};
