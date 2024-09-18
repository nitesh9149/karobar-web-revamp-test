import React, { useEffect, useMemo, useState } from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/utils";
import { Button, buttonVariants } from "./button";
import { useUserStore } from "@/stores/user";
import { calendarTypes } from "@/config/region";
import NepaliDate from "nepali-date-converter";
import {
  formatObj,
  getYearIndex,
  monthDaysMappings,
} from "nepali-date-converter/dist/lib/nepali-date-helper";

function Calendar(props) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);

  return calendarTypes.bs === calendarType ? (
    <NepaliCalendar {...props} />
  ) : (
    <StandardCalendar {...props} />
  );
}

function StandardCalendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "p-3 w-[250px] bg-secondary  rounded-4 border border-border shadow-4 font-normal",
        className
      )}
      classNames={{
        months: "flex flex-col space-y-4",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-14 text-default font-medium",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ intent: "ghost" }),
          "absolute text-icon-active rounded-3 flex items-center justify-center h-9 w-9 p-0"
        ),
        nav_button_previous: "left-1",
        nav_button_next: "right-1",

        table: "w-full border-collapse space-y-1",
        head_row: "flex py-2",
        head_cell:
          "text-default-secondary rounded-3 w-full font-normal text-14",

        row: "flex w-full mt-0",
        cell: cn(
          "w-full aspect-square relative overflow-hidden p-0 text-center text-14 focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-surface-primary [&:has([aria-selected].day-outside)]:bg-surface-primary [&:has([aria-selected].day-range-end)]:rounded-r-3",
          props.mode === "range"
            ? "[&:has(>.day-range-end)]:rounded-r-3 [&:has(>.day-range-start)]:!bg-fill-primary [&:has(>.day-range-start)]:!text-primary-on-bg-fill [&:has(>.day-range-start)]:rounded-l-3"
            : "[&:has([aria-selected])]:rounded-3"
        ),

        day: cn("w-full aspect-square p-0 font-normal"),
        day_range_start:
          "day-range-start !text-primary-on-bg-fill !bg-fill-primary",
        day_range_end:
          "day-range-end !text-primary-on-bg-fill !bg-fill-primary",
        day_selected:
          "bg-fill-primary text-primary-on-bg-fill hover:bg-fill-primary-hover  focus:bg-fill-primary focus:text-primary-on-bg-fill",
        day_today: "bg-surface-primary text-default",
        day_outside:
          "day-outside text-disabled aria-selected:bg-surface-primary aria-selected:text-default",
        day_disabled: "text-disabled opacity-50",
        day_range_middle:
          "aria-selected:bg-surface-primary aria-selected:text-default",
        day_hidden: "invisible",

        ...classNames,
      }}
      components={{
        IconLeft: () => <ChevronLeft />,
        IconRight: () => <ChevronLeft className="rotate-180" />,
      }}
      {...props}
    />
  );
}

function NepaliCalendar({
  mode,
  selected: initiallySelected,
  onSelect,
  className,
}) {
  const [month, setMonth] = useState(() => {
    if (mode === "single") {
      return initiallySelected
        ? NepaliDate.fromAD(initiallySelected)
        : new NepaliDate();
    } else if (mode === "range") {
      const { from } = initiallySelected;
      if (from) {
        return NepaliDate.fromAD(from);
      }
      return new NepaliDate();
    }
  });

  const [selected, setSelected] = useState(() => {
    if (mode === "single") {
      return initiallySelected
        ? NepaliDate.fromAD(initiallySelected)
        : undefined;
    } else if (mode === "range") {
      const { from, to } = initiallySelected;
      if (from && to) {
        return { from: NepaliDate.fromAD(from), to: NepaliDate.fromAD(to) };
      }
      return { from: undefined, to: undefined };
    }
  });

  function nextMonth() {
    let newMonthIndex = month.getMonth() + 1;
    let year = month.getYear();
    if (newMonthIndex > 11) {
      year++;
      newMonthIndex = 0;
    }

    setMonth(new NepaliDate(year, newMonthIndex, 1));
  }

  function previousMonth() {
    let newMonthIndex = month.getMonth() - 1;

    let year = month.getYear();
    if (newMonthIndex < 0) {
      year--;
      newMonthIndex = 11;
    }

    setMonth(new NepaliDate(year, newMonthIndex, 1));
  }

  function isSelected(date) {
    if (mode === "single") {
      return selected && isSameDay(date, selected);
    } else if (mode === "range") {
      const { from, to } = selected;
      return (
        from &&
        to &&
        ((isAfter(date, from) && isBefore(date, to)) ||
          isSameDay(from, date) ||
          isSameDay(to, date))
      );
    }
  }

  function getRangeValue(date) {
    const { from, to } = selected;
    if (!from && !to) return null;

    if (isSameDay(from, date) && isSameDay(to, date)) return null;
    else if (isSameDay(from, date)) return "rangeStart";
    else if (isSameDay(to, date)) return "rangeEnd";
    else if (isAfter(date, from) && isBefore(date, to)) return "rangeMiddle";

    return null;
  }

  function handleDayClick(date) {
    if (mode === "single") {
      setSelected(date);
      onSelect(date.toJsDate());
    } else if (mode === "range") {
      const newRange = addToRange(date, selected);
      setSelected(newRange);
      if (newRange?.from && newRange.to) {
        onSelect({
          from: newRange.from.toJsDate(),
          to: newRange.to.toJsDate(),
        });
      } else {
        onSelect(newRange);
      }
    }
  }

  function addToRange(date, initialRange) {
    const { from, to } = initialRange || {};

    let range;

    if (!from && !to) {
      range = { from: date, to: date };
    } else if (from && !to) {
      if (isSameDay(from, date)) {
        range = { from: undefined, to: undefined };
      } else if (isBefore(date, from)) {
        range = { from: date, to: from };
      } else {
        range = { from, to: date };
      }
    } else if (from && to) {
      if (isSameDay(from, date) && isSameDay(to, date)) {
        range = { from: undefined, to: undefined };
      } else if (isSameDay(date, from)) {
        range = { from, to: date };
      } else if (isSameDay(date, to)) {
        range = { from: date, to: date };
      } else if (isBefore(date, from)) {
        range = { from: date, to: to };
      } else if (isAfter(date, from)) {
        range = { from, to: date };
      } else if (isAfter(date, to)) {
        range = { from, to: date };
      } else {
        throw new Error("Invalid range");
      }
    }

    return range;
  }

  const year = month.getYear();
  const monthName = formatObj["en"]["month"]["long"][month.getMonth()];
  const dates = useMemo(() => getDatesOfMonth(month), [month]);

  useEffect(() => {
    if (mode === "single") {
      setSelected(
        initiallySelected ? NepaliDate.fromAD(initiallySelected) : undefined
      );
    } else if (mode === "range") {
      const { from, to } = initiallySelected;
      if (from && to) {
        setSelected({
          from: NepaliDate.fromAD(from),
          to: NepaliDate.fromAD(to),
        });
      } else {
        setSelected({ from, to });
      }
    }
  }, [initiallySelected, mode]);

  return (
    <div
      className={cn(
        "p-3 w-[250px] bg-secondary  rounded-4 border border-border shadow-4 font-normal",
        className
      )}
    >
      <div className="space-y-4">
        <div className="pt-1 justify-center relative flex items-center">
          <Button
            intent="ghost"
            className="absolute left-1 text-icon-active rounded-3 flex items-center justify-center h-9 w-9 p-0"
            onClick={previousMonth}
          >
            <ChevronLeft />
          </Button>

          <div className="text-14 text-default font-medium">
            {monthName} {year}
          </div>

          <Button
            intent="ghost"
            className="absolute right-1 text-icon-active rounded-3 flex items-center justify-center h-9 w-9 p-0"
            onClick={nextMonth}
          >
            <ChevronLeft className="rotate-180" />
          </Button>
        </div>

        <div>
          <div className="grid grid-cols-7 py-2">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((weekName) => (
              <span
                key={weekName}
                className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14"
              >
                {weekName}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {dates.map((date, idx) => {
              const rangePosition =
                mode === "range" ? getRangeValue(date) : null;

              return (
                <span
                  key={idx}
                  onClick={() => handleDayClick(date)}
                  className={cn(
                    "cursor-pointer rounded-3 flex items-center justify-center w-full aspect-square relative overflow-hidden p-0 font-normal text-center text-14",
                    !isSameMonth(month, date) && "text-disabled",
                    isToday(date) && "bg-surface-primary text-default",
                    isSelected(date) && "bg-fill-primary text-default",
                    rangePosition === "rangeStart" &&
                      "text-default rounded-r-none",
                    rangePosition === "rangeEnd" &&
                      "text-default rounded-l-none",
                    rangePosition === "rangeMiddle" &&
                      "bg-surface-primary text-default rounded-none"
                  )}
                >
                  {date.getDate()}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChevronLeft({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
      aria-hidden
      focusable={false}
      className={cn("text-icon-icon group-hover:text-icon-active", className)}
    >
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M10 12L6 8l4-4"
      ></path>
    </svg>
  );
}

function getMonthStartDayOfWeek(monthDate) {
  const { month, year } = monthDate.getBS();
  return new NepaliDate(year, month, 1).getDay();
}

function getDatesOfMonth(monthDate) {
  const { month, year } = monthDate.getBS();
  const monthStartDayOfWeek = getMonthStartDayOfWeek(monthDate);
  const [totalDaysInMonth] = monthDaysMappings[getYearIndex(year)][month];

  let previousYear = year;
  let previousMonthIndex = month - 1;

  if (month === 0) {
    previousYear -= 1;
    previousMonthIndex = 11;
  }

  const [totalDaysInPreviousMonth] =
    monthDaysMappings[getYearIndex(previousYear)][previousMonthIndex];

  const previousMonthDates = [];

  for (
    let date = totalDaysInPreviousMonth - monthStartDayOfWeek + 1;
    date <= totalDaysInPreviousMonth;
    date++
  ) {
    previousMonthDates.push(
      new NepaliDate(previousYear, previousMonthIndex, date)
    );
  }

  const dates = [];

  for (let date = 1; date <= totalDaysInMonth; date++) {
    dates.push(new NepaliDate(year, month, date));
  }

  const totalDateInCalendar = 6 * 7;
  const totalNextMonthDateShown =
    totalDateInCalendar - totalDaysInMonth - monthStartDayOfWeek;

  let nextYear = year;
  let nextMonthIndex = month + 1;

  if (month === 11) {
    nextYear = year + 1;
    nextMonthIndex = 0;
  }

  const nextMonthDates = [];

  for (let date = 1; date <= totalNextMonthDateShown; date++) {
    nextMonthDates.push(new NepaliDate(nextYear, nextMonthIndex, date));
  }

  return [...previousMonthDates, ...dates, ...nextMonthDates];
}

function isBefore(date, dateToCompare) {
  if (date.getYear() < dateToCompare.getYear()) {
    return true;
  } else if (
    date.getYear() === dateToCompare.getYear() &&
    date.getMonth() < dateToCompare.getMonth()
  ) {
    return true;
  } else if (
    date.getYear() === dateToCompare.getYear() &&
    date.getMonth() === dateToCompare.getMonth() &&
    date.getDate() < dateToCompare.getDate()
  ) {
    return true;
  }

  return false;
}

function isToday(date) {
  const todayDate = new NepaliDate();
  return isSameDay(date, todayDate);
}

function isAfter(date, dateToCompare) {
  return !isBefore(date, dateToCompare);
}

function isSameDay(date1, date2) {
  return (
    date1.getYear() === date2.getYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function isSameMonth(date1, date2) {
  return (
    date1.getYear() === date2.getYear() && date1.getMonth() === date2.getMonth()
  );
}

export { Calendar };
