import React, { useState } from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/utils";
import { Button, buttonVariants } from "./button";
import { useUserStore } from "@/stores/user";
import { calendarTypes } from "@/config/region";
import NepaliDate from "nepali-date-converter";

function Calendar(props) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);

  if (props.mode === "range") {
    return <StandardCalendar {...props} />;
  }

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

function NepaliCalendar({ selected: initiallySelected, onSelect, className }) {
  const [month, setMonth] = useState(
    initiallySelected ? NepaliDate.fromAD(initiallySelected) : new NepaliDate()
  );

  const [selected, setSelected] = useState(
    initiallySelected ? NepaliDate.fromAD(initiallySelected) : undefined
  );

  function nextMonth() {
    let _month = month.getMonth() + 1;
    let _year = month.getYear();
    if (_month > 11) {
      _year++;
      _month = 0;
    }

    setMonth(new NepaliDate(_year, _month, 1));
  }

  function previousMonth() {
    let _month = month.getMonth() - 1;
    let _year = month.getYear();
    if (_month < 0) {
      _year--;
      _month = 11;
    }

    setMonth(new NepaliDate(_year, _month, 1));
  }

  function isToday(date) {
    const todayDate = new NepaliDate();
    return isSame(date, todayDate);
  }

  function isSelected(date) {
    return selected && isSame(date, selected);
  }

  function handleDayClick(date) {
    setSelected(date);
    onSelect(date.toJsDate());
  }

  const year = month.getYear();
  const monthName = ENGLISH_NEPALI_MONTH[month.getMonth()];
  const monthStartDayOfWeek = getMonthStartDayOfWeek(month);
  const days = getDaysInAMonth(month);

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
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Su
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Mo
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Tu
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              We
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Th
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Fr
            </span>
            <span className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14">
              Sa
            </span>
          </div>

          <div className="grid grid-cols-7">
            <div style={{ gridColumn: `span ${monthStartDayOfWeek}` }} />
            {days.map((day, idx) => (
              <span
                key={idx}
                onClick={() => handleDayClick(day)}
                className={cn(
                  "cursor-pointer rounded-3 flex items-center justify-center w-full aspect-square relative overflow-hidden p-0 font-normal text-center text-14",
                  isToday(day) && "bg-surface-primary text-default",
                  isSelected(day) && "bg-fill-primary"
                )}
              >
                {day.getDate()}
              </span>
            ))}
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

export { Calendar };

function getDaysInAMonth(month) {
  let endDate;
  YEAR_DATES.forEach((yearData) => {
    if (yearData.year == month.getYear()) {
      yearData.value.forEach((data, index) => {
        if (index == month.getMonth()) {
          endDate = data;
        }
      });
    }
  });

  return Array(endDate)
    .fill()
    .map(
      (_, idx) => new NepaliDate(month.getYear(), month.getMonth(), idx + 1)
    );
}

function isSame(date1, date2) {
  return (
    date1.getYear() === date2.getYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function getMonthStartDayOfWeek(month) {
  let startDayOfWeek;
  const currentDateValue = new NepaliDate(month.getYear(), month.getMonth(), 1);

  ENGLISH_WEEK.forEach((data, index) => {
    if (currentDateValue.format("dd") == "Sun") {
      startDayOfWeek = 7;
    } else if (currentDateValue.format("dd") == data) {
      startDayOfWeek = index;
    }
  });
  return startDayOfWeek;
}

const ENGLISH_NEPALI_MONTH = [
  "Baisakh",
  "Jestha",
  "Asar",
  "Shrawan",
  "Bhadra",
  "Aswin",
  "Kartik",
  "Mangsir",
  "Poush",
  "Magh",
  "Falgun",
  "Chaitra",
];

const YEAR_DATES = [
  { year: 2000, value: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31] },
  { year: 2001, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2002, value: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2003, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2004, value: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31] },
  { year: 2005, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2006, value: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2007, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2007, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2008, value: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31] },
  { year: 2009, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2010, value: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2011, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2012, value: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30] },
  { year: 2013, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2014, value: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2015, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2016, value: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30] },
  { year: 2017, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2018, value: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2019, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31] },
  { year: 2020, value: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2021, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2022, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30] },
  { year: 2023, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31] },
  { year: 2024, value: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2025, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2026, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2027, value: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31] },
  { year: 2028, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2029, value: [31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2030, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2031, value: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31] },
  { year: 2032, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2033, value: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2034, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2035, value: [30, 32, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31] },
  { year: 2036, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2037, value: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2038, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2039, value: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30] },
  { year: 2040, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2041, value: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2042, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2043, value: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30] },
  { year: 2044, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2045, value: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2046, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2047, value: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2048, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2049, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30] },
  { year: 2050, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31] },
  { year: 2051, value: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2052, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2053, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30] },
  { year: 2054, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31] },
  { year: 2055, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2056, value: [31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2057, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2058, value: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31] },
  { year: 2059, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2060, value: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2061, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2062, value: [30, 32, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31] },
  { year: 2063, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2064, value: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2065, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2066, value: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31] },
  { year: 2067, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2068, value: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2069, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2070, value: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30] },
  { year: 2071, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2072, value: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2073, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31] },
  { year: 2074, value: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2075, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2076, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30] },
  { year: 2077, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31] },
  { year: 2078, value: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2079, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
  { year: 2080, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30] },
  { year: 2081, value: [31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30] },
  { year: 2082, value: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30] },
  { year: 2083, value: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30] },
  { year: 2084, value: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30] },
  { year: 2085, value: [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30] },
  { year: 2086, value: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30] },
  { year: 2087, value: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30] },
  { year: 2088, value: [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30] },
  { year: 2089, value: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30] },
  { year: 2090, value: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30] },
  { year: 2091, value: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30] },
  { year: 2092, value: [30, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30] },
  { year: 2093, value: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30] },
  { year: 2094, value: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30] },
  { year: 2095, value: [31, 31, 32, 31, 31, 31, 30, 29, 30, 30, 30, 30] },
  { year: 2096, value: [30, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30] },
  { year: 2097, value: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30] },
  { year: 2098, value: [31, 31, 32, 31, 31, 31, 29, 30, 29, 30, 29, 31] },
  { year: 2099, value: [31, 31, 32, 31, 31, 31, 30, 29, 29, 30, 30, 30] },
];

const ENGLISH_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
