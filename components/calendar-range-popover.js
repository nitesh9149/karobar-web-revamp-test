import * as React from "react";
import { Input } from "@/components/ui/input";
import {
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameYear,
  isToday,
  isValid,
  isYesterday,
  parse,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
} from "date-fns";
import { Label } from "@/components/ui/label";
import { PopoverClose } from "./ui/popover";
import { Button } from "./ui/button";
import { Calendar } from "./ui/calendar";
import { cn } from "@/utils";

function CalendarRangePopover({
  selected,
  onSelect,
  onDateDisplayChange: setDateDisplay,
}) {
  const [selectedRange, setSelectedRange] = React.useState({
    from: selected.from,
    to: selected.to,
  });

  const filter = getFilterValueFromCalendarRange(selectedRange);

  const [fromValue, setFromValue] = React.useState(
    selectedRange.from ? format(selectedRange.from, "MMM dd, yyyy") : ""
  );

  const [toValue, setToValue] = React.useState(
    selectedRange.to || selectedRange.from
      ? format(selectedRange.to || selectedRange.from, "MMM dd, yyyy")
      : ""
  );

  function handleCalendarRange(range) {
    const modifiedRange = { from: range?.from, to: range?.to || range?.from };

    if (modifiedRange?.from) {
      setFromValue(format(modifiedRange.from, "MMM dd, yyyy"));
    } else {
      setFromValue("");
    }
    if (modifiedRange?.to) {
      setToValue(format(modifiedRange.to, "MMM dd, yyyy"));
    } else {
      setToValue("");
    }
    setSelectedRange(modifiedRange);
  }

  function handleFromValueChange(e) {
    let nextValue = e.target.value;
    const date = parse(nextValue, "y-MM-dd", new Date());
    if (isValid(date) && isBefore(date, selectedRange.to)) {
      const range = { ...selectedRange, from: date };
      setSelectedRange(range);
    }
    setFromValue(nextValue);
  }

  function handleToValueChange(e) {
    let nextValue = e.target.value;
    const date = parse(nextValue, "y-MM-dd", new Date());
    if (isValid(date) && isAfter(date, selectedRange.from)) {
      const range = { ...selectedRange, to: date };
      setSelectedRange(range);
    }
    setToValue(nextValue);
  }

  function updateCalendarFilterWithRange(calendarFilterOption) {
    const formatStr = "MMM dd, yyyy";
    const currentDate = new Date();
    if (calendarFilterOption === "All Date") {
      setFromValue("");
      setToValue("");
      setSelectedRange({ from: undefined, to: undefined });
    } else if (calendarFilterOption === "Today") {
      const date = format(new Date(), formatStr);
      setFromValue(date);
      setToValue(date);
      setSelectedRange({ from: new Date(), to: new Date() });
    } else if (calendarFilterOption === "Yesterday") {
      const yesterday = subDays(new Date(), 1);
      const formattedYesterday = format(subDays(new Date(), 1), formatStr);
      setFromValue(formattedYesterday);
      setToValue(formattedYesterday);
      setSelectedRange({ from: yesterday, to: yesterday });
    } else if (calendarFilterOption === "This Week") {
      const weekStartDate = startOfWeek(currentDate);
      const weekEndDate = endOfWeek(currentDate);
      setFromValue(format(weekStartDate, formatStr));
      setToValue(format(weekEndDate, formatStr));
      setSelectedRange({ from: weekStartDate, to: weekEndDate });
    } else if (calendarFilterOption === "This Month") {
      const monthStartDate = startOfMonth(currentDate);
      const monthEndDate = endOfMonth(currentDate);
      setFromValue(format(monthStartDate, formatStr));
      setToValue(format(monthEndDate, formatStr));
      setSelectedRange({ from: monthStartDate, to: monthEndDate });
    } else if (calendarFilterOption === "Last Month") {
      const lastMonthDate = subMonths(currentDate, 1);
      const lastMonthStartDate = startOfMonth(lastMonthDate);
      const lastMonthEndDate = endOfMonth(lastMonthDate);
      setFromValue(format(lastMonthStartDate, formatStr));
      setToValue(format(lastMonthEndDate, formatStr));
      setSelectedRange({ from: lastMonthStartDate, to: lastMonthEndDate });
    } else if (calendarFilterOption === "This Year") {
      const yearStartDate = startOfYear(currentDate);
      const yearEndDate = endOfYear(currentDate);
      setFromValue(format(yearStartDate, formatStr));
      setToValue(format(yearEndDate, formatStr));
      setSelectedRange({ from: yearStartDate, to: yearEndDate });
    }
  }

  function handleApply() {
    const filterVal = getFilterValueFromCalendarRange(selectedRange);
    if (filterVal) {
      setDateDisplay(filterVal);
    } else {
      const { from, to } = selectedRange;
      const sameYear = isSameYear(from, to);
      const standardFormatStr = "MMM dd, yyyy";
      const fromFormatStr = sameYear ? "MMM dd" : standardFormatStr;
      setDateDisplay(
        `${format(from, fromFormatStr)}-${format(to, standardFormatStr)}`
      );
    }
    onSelect(selectedRange);
  }

  return (
    <div className="rounded-4 bg-background border border-soft ">
      <div className="grid grid-cols-[154px_1fr]">
        <div className="p-2 border-r basis-[154px] border-soft">
          <ul>
            {calendarFilterOptions.map((calendarFilterOption) => {
              const active = calendarFilterOption === filter;
              return (
                <li key={calendarFilterOption}>
                  <Button
                    intent="ghost"
                    size="2"
                    onClick={() =>
                      updateCalendarFilterWithRange(calendarFilterOption)
                    }
                    className={cn(
                      "relative py-2 pl-[30px] pr-1.5 w-full justify-start",
                      active ? "font-medium" : "font-normal"
                    )}
                  >
                    {active && (
                      <span className="flex items-center justify-center  absolute text-icon-primary inset-y-0 left-[6px]">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="8"
                          viewBox="0 0 12 8"
                          fill="none"
                        >
                          <path
                            d="M4.36667 6.1L10.0167 0.45C10.15 0.316667 10.3083 0.25 10.4917 0.25C10.675 0.25 10.8333 0.316667 10.9667 0.45C11.1 0.583333 11.1667 0.741667 11.1667 0.925C11.1667 1.10833 11.1 1.26667 10.9667 1.4L4.83334 7.53333C4.70001 7.66667 4.54445 7.73333 4.36667 7.73333C4.18889 7.73333 4.03334 7.66667 3.90001 7.53333L1.03334 4.66667C0.900006 4.53333 0.836117 4.375 0.841672 4.19167C0.847228 4.00833 0.916672 3.85 1.05001 3.71667C1.18334 3.58333 1.34167 3.51667 1.52501 3.51667C1.70834 3.51667 1.86667 3.58333 2.00001 3.71667L4.36667 6.1Z"
                            fill="currentColor"
                          />
                        </svg>
                      </span>
                    )}
                    {calendarFilterOption}
                  </Button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="w-full p-3 space-y-3">
          <div className="flex items-end gap-2">
            <Label className="flex flex-col gap-y-0">
              {/* From */}
              <Input
                intent="transparent"
                size="slim"
                className="max-w-[120px]"
                value={fromValue}
                onFocus={() => {
                  const date = parse(fromValue, "MMM dd, yyyy", new Date());
                  if (isValid(date)) {
                    setFromValue(format(fromValue, "yyyy-MM-dd"));
                  }
                }}
                onBlur={() => {
                  const date = parse(fromValue, "y-MM-dd", new Date());
                  if (isValid(date)) {
                    setFromValue(format(selectedRange.from, "MMM dd, yyyy"));
                  } else if (selectedRange?.from) {
                    setFromValue(format(selectedRange.from, "MMM dd, yyyy"));
                  }
                }}
                placeholder="YYYY-MM-DD"
                onChange={handleFromValueChange}
              />
            </Label>

            <div className="flex-shrink-0 pb-2">
              <ArrowRightIcon />
            </div>

            <Label className="flex flex-col gap-y-0">
              {/* Upto */}
              <Input
                intent="transparent"
                size="slim"
                value={toValue}
                placeholder="YYYY-MM-DD"
                className="max-w-[120px]"
                onFocus={() => {
                  const date = parse(toValue, "MMM dd, yyyy", new Date());
                  if (isValid(date)) {
                    setToValue(format(toValue, "yyyy-MM-dd"));
                  }
                }}
                onBlur={() => {
                  const date = parse(toValue, "y-MM-dd", new Date());
                  if (isValid(date)) {
                    setToValue(format(selectedRange.to, "MMM dd, yyyy"));
                  } else if (selectedRange?.to) {
                    setToValue(format(selectedRange.to, "MMM dd, yyyy"));
                  }
                }}
                onChange={handleToValueChange}
              />
            </Label>
          </div>
          <div className="w-full">
            <Calendar
              mode="range"
              today={false}
              selected={selectedRange}
              onSelect={handleCalendarRange}
              className="w-full border-soft bg-inherit shadow-none"
            />
          </div>
        </div>
      </div>
      <div className="border-t border-soft py-4 px-4 flex justify-end gap-x-3">
        <PopoverClose asChild>
          <Button size="2" intent="outline">
            Cancel
          </Button>
        </PopoverClose>
        <PopoverClose asChild>
          <Button
            onClick={handleApply}
            disabled={
              filter === "All Date"
                ? false
                : !selectedRange?.from && !selectedRange?.to
            }
            size="2"
          >
            Apply
          </Button>
        </PopoverClose>
      </div>
    </div>
  );
}

function getFilterValueFromCalendarRange(range) {
  const currentDate = new Date();
  const lastMonthDate = subMonths(currentDate, 1);

  if (range?.from && (range?.to || range.from)) {
    const weekStartDate = startOfWeek(currentDate);
    const weekEndDate = endOfWeek(currentDate);

    const monthStartDate = startOfMonth(currentDate);
    const monthEndDate = endOfMonth(currentDate);

    const lastMonthStartDate = startOfMonth(lastMonthDate);
    const lastMonthEndDate = endOfMonth(lastMonthDate);

    const yearStartDate = startOfYear(currentDate);
    const yearEndDate = endOfYear(currentDate);

    if (isToday(range.from) && isToday(range.to)) {
      return "Today";
    } else if (isYesterday(range.from) && isYesterday(range.to)) {
      return "Yesterday";
    } else if (
      isSameDay(range.from, weekStartDate) &&
      isSameDay(range.to, weekEndDate)
    ) {
      return "This Week";
    } else if (
      isSameDay(range.from, monthStartDate) &&
      isSameDay(range.to, monthEndDate)
    ) {
      return "This Month";
    } else if (
      isSameDay(range.from, lastMonthStartDate) &&
      isSameDay(range.to, lastMonthEndDate)
    ) {
      return "Last Month";
    } else if (
      isSameDay(range.from, yearStartDate) &&
      isSameDay(range.to, yearEndDate)
    ) {
      return "This Year";
    } else {
      return null;
    }
  } else if (!range?.from && !range?.to) {
    return "All Date";
  }
}

const ALL_DATE = "All Date";
const TODAY = "Today";
const YESTERDAY = "Yesterday";
const THIS_WEEK = "This Week";
const THIS_MONTH = "This Month";
const LAST_MONTH = "Last Month";
const THIS_YEAR = "This Year";

const calendarFilterOptions = [
  ALL_DATE,
  TODAY,
  YESTERDAY,
  THIS_WEEK,
  THIS_MONTH,
  LAST_MONTH,
  THIS_YEAR,
];

function ArrowRightIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill="none"
      viewBox="0 0 24 24"
      focusable={false}
      aria-hidden
      className="text-icon-icon"
    >
      <mask
        id="mask0_2714_176676"
        style={{ maskType: "alpha" }}
        width="24"
        height="24"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
      </mask>
      <g mask="url(#mask0_2714_176676)">
        <path
          fill="currentColor"
          d="M16.15 13H5a.967.967 0 01-.713-.288.967.967 0 01-.287-.713c0-.283.096-.52.287-.712A.968.968 0 015 10.999h11.15L13.3 8.15a.916.916 0 01-.288-.7c.009-.266.105-.5.288-.7.2-.2.438-.304.712-.312a.93.93 0 01.713.288L19.3 11.3c.1.1.17.208.212.324.042.117.063.242.063.375 0 .134-.02.259-.063.375a.877.877 0 01-.212.325l-4.575 4.575a.93.93 0 01-.713.288 1.02 1.02 0 01-.712-.313c-.183-.2-.28-.433-.288-.7a.916.916 0 01.288-.7L16.15 13z"
        ></path>
      </g>
    </svg>
  );
}

export {
  CalendarRangePopover,
  ALL_DATE,
  TODAY,
  THIS_MONTH,
  calendarFilterOptions,
};
