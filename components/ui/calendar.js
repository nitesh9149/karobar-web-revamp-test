import React, { useEffect, useMemo, useState } from "react";
import { DayPicker, CaptionDropdowns, useNavigation } from "react-day-picker";
import { cn } from "@/utils";
import { Button } from "./button";
import { useUserStore } from "@/stores/user";
import { CalendarTypeEnum, region as regionConfig } from "@/config/region";
import NepaliDate from "nepali-date-converter";
import {
  EPOCH_YEAR,
  formatObj,
  getYearIndex,
  monthDaysMappings,
} from "nepali-date-converter/dist/lib/nepali-date-helper";
import { useLanguage } from "@/hooks/use-language";
import { useNepaliCalendarLanguageCode } from "@/hooks/use-nepali-calendar-language-code";
import { useTranslation } from "@/lib/next-i18next";

function Calendar({ showCalendarTypeSwitch = true, ...props }) {
  const preferredCalendarType = useUserStore(
    (state) => state.preferences.calendarType,
  );
  const [calendarType, setCalendarType] = useState(preferredCalendarType);

  const switchButton = showCalendarTypeSwitch ? (
    <SwitchCalendarTypeButton
      calendarType={calendarType}
      setCalendarType={setCalendarType}
    />
  ) : null;

  return CalendarTypeEnum.bs === calendarType ? (
    <NepaliCalendar {...props} switchCalendarTypeButton={switchButton} />
  ) : (
    <StandardCalendar {...props} switchCalendarTypeButton={switchButton} />
  );
}

function SwitchCalendarTypeButton({ calendarType, setCalendarType }) {
  const { t } = useTranslation();

  // Only render when the region actually supports both calendar types.
  const supportsBoth =
    regionConfig.calendarTypes.includes(CalendarTypeEnum.ad) &&
    regionConfig.calendarTypes.includes(CalendarTypeEnum.bs);

  if (!supportsBoth) return null;

  const isBS = calendarType === CalendarTypeEnum.bs;
  const targetType = isBS ? CalendarTypeEnum.ad : CalendarTypeEnum.bs;

  return (
    <Button
      intent="plain"
      size="1"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setCalendarType(targetType);
      }}
    >
      {t("switchToCalendarType", { calendarType: targetType })}
    </Button>
  );
}

const AD_FROM_YEAR = 2000;
// Cap the AD calendar at the last AD year fully covered by the BS<->AD
// converter (BS goes up to 2090 ≈ 13 Apr 2034). That final AD year is only
// partial, so drop it — every selectable AD year then maps to an in-range BS
// year (otherwise picking e.g. Dec 2034 would break switching to BS).
const BS_MAX_YEAR = EPOCH_YEAR + monthDaysMappings.length - 1;
const MAX_SUPPORTED_AD_DATE = new NepaliDate(
  BS_MAX_YEAR,
  11,
  monthDaysMappings[getYearIndex(BS_MAX_YEAR)][11][0],
).toJsDate();
const AD_TO_YEAR =
  MAX_SUPPORTED_AD_DATE.getMonth() === 11 &&
  MAX_SUPPORTED_AD_DATE.getDate() === 31
    ? MAX_SUPPORTED_AD_DATE.getFullYear()
    : MAX_SUPPORTED_AD_DATE.getFullYear() - 1;

const calendarDropdownClassName =
  "cursor-pointer rounded-3 border border-border bg-background px-1.5 py-1 text-14 font-medium text-default hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-focus";

// Wide enough for the longest localised month name / a 4-digit year plus the
// native select arrow, and narrow enough to leave a gap either side of the
// prev/next chevrons in the 280px calendar.
const monthDropdownClassName = "w-[100px]";
const yearDropdownClassName = "w-[76px]";

function CalendarDropdown({ name, value, onChange, children, ...props }) {
  return (
    <select
      name={name}
      aria-label={props["aria-label"]}
      value={value}
      onChange={onChange}
      className={cn(
        calendarDropdownClassName,
        name === "months" ? monthDropdownClassName : yearDropdownClassName,
      )}
    >
      {children}
    </select>
  );
}

// Caption row shared by both calendars. The prev/next chevrons sit in the
// normal flow (not absolutely positioned) so they can never overlap the
// month/year dropdowns, whatever width the calendar is rendered at — the range
// picker renders it full-width. When a chevron is hidden at the edge of the
// supported range its slot stays reserved, keeping the dropdowns centred.
function CalendarCaptionRow({ onPrevious, onNext, children }) {
  return (
    <div className="flex w-full items-center gap-1 pt-1">
      <CaptionNavButton onClick={onPrevious} label="Previous month" />
      <div className="flex min-w-0 flex-1 items-center justify-center gap-1">
        {children}
      </div>
      <CaptionNavButton onClick={onNext} label="Next month" next />
    </div>
  );
}

function CaptionNavButton({ onClick, label, next }) {
  if (!onClick) return <span className="h-7 w-7 shrink-0" aria-hidden />;

  return (
    <Button
      intent="ghost"
      aria-label={label}
      onClick={onClick}
      className="h-7 w-7 shrink-0 rounded-3 p-0 text-icon-active flex items-center justify-center"
    >
      <ChevronLeft className={next ? "rotate-180" : undefined} />
    </Button>
  );
}

function StandardCalendar({
  className,
  classNames,
  selected,
  showOutsideDays = true,
  switchCalendarTypeButton,
  fromYear = AD_FROM_YEAR,
  toYear = AD_TO_YEAR,
  ...props
}) {
  const [language] = useLanguage();
  return (
    <DayPicker
      locale={language.dateLocale}
      selected={typeof selected === "string" ? new Date(selected) : selected}
      showOutsideDays={showOutsideDays}
      captionLayout="dropdown-buttons"
      fromYear={fromYear}
      toYear={toYear}
      className={cn(
        "p-3 w-[280px] bg-secondary  rounded-4 border border-border shadow-4 font-normal",
        className,
      )}
      classNames={{
        months: "flex flex-col space-y-4",
        month: "space-y-2",
        caption_label: "text-14 text-default font-medium",
        caption_dropdowns: "flex min-w-0 items-center gap-1 justify-center",
        vhidden: "sr-only",

        table: "w-full border-collapse space-y-1",
        head_row: "flex py-2",
        head_cell:
          "text-default-secondary rounded-3 w-full font-normal text-14",

        row: "flex w-full mt-0",
        cell: cn(
          "w-full aspect-square relative overflow-hidden p-0 text-center text-14 focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-surface-primary [&:has([aria-selected].day-outside)]:bg-surface-primary [&:has([aria-selected].day-range-end)]:rounded-r-3",
          props.mode === "range"
            ? "[&:has(>.day-range-end)]:rounded-r-3 [&:has(>.day-range-start)]:!bg-fill-primary [&:has(>.day-range-start)]:!text-primary-on-bg-fill [&:has(>.day-range-start)]:rounded-l-3"
            : "[&:has([aria-selected])]:rounded-3",
        ),

        day: cn("w-full aspect-square p-0 font-normal"),
        day_range_start:
          "day-range-start !text-primary-on-bg-fill !bg-fill-primary",
        day_range_end:
          "day-range-end !text-primary-on-bg-fill !bg-fill-primary",
        day_selected:
          "!bg-fill-primary !text-primary-on-bg-fill hover:bg-fill-primary-hover  focus:!bg-fill-primary focus:!text-primary-on-bg-fill",
        day_today: "bg-surface-primary text-default",
        day_outside:
          "day-outside text-disabled aria-selected:bg-surface-primary aria-selected:text-default",
        day_disabled: "text-disabled opacity-50",
        day_range_middle:
          "day-range-middle [&.day-range-middle]:!bg-surface-primary [&.day-range-middle]:!text-default",
        day_hidden: "invisible",

        ...classNames,
      }}
      components={{
        Dropdown: CalendarDropdown,
        // Custom caption so the AD/BS switch button sits between the
        // month/year dropdowns and the day grid (matches the BS calendar).
        Caption: (captionProps) => (
          <StandardCalendarCaption
            {...captionProps}
            switchCalendarTypeButton={switchCalendarTypeButton}
          />
        ),
      }}
      {...props}
    />
  );
}

function StandardCalendarCaption({
  displayMonth,
  displayIndex,
  id,
  switchCalendarTypeButton,
}) {
  const { previousMonth, nextMonth, goToMonth } = useNavigation();

  return (
    <div className="flex flex-col items-center gap-1">
      <CalendarCaptionRow
        onPrevious={previousMonth ? () => goToMonth(previousMonth) : undefined}
        onNext={nextMonth ? () => goToMonth(nextMonth) : undefined}
      >
        <CaptionDropdowns
          displayMonth={displayMonth}
          displayIndex={displayIndex}
          id={id}
        />
      </CalendarCaptionRow>
      {switchCalendarTypeButton}
    </div>
  );
}

// Safely convert an AD date to a NepaliDate. Returns undefined when the date
// falls outside the converter's supported range (BS 2000/01/01 - 2090/12/30)
// instead of throwing (which would crash the calendar on legacy data).
function safeFromAD(value) {
  if (!value) return undefined;
  const date = typeof value === "string" ? new Date(value) : value;
  try {
    return NepaliDate.fromAD(date);
  } catch {
    return undefined;
  }
}

function NepaliCalendar({
  mode,
  selected: initiallySelected,
  today = true,
  onSelect,
  className,
  disabled,
  switchCalendarTypeButton,
}) {
  const nepaliCalendarLanguageCode = useNepaliCalendarLanguageCode();

  const [month, setMonth] = useState(() => {
    if (mode === "single") {
      return safeFromAD(initiallySelected) ?? new NepaliDate();
    } else if (mode === "range") {
      return safeFromAD(initiallySelected?.from) ?? new NepaliDate();
    }
  });

  const [selected, setSelected] = useState(() => {
    if (mode === "single") {
      return safeFromAD(initiallySelected);
    } else if (mode === "range") {
      const { from, to } = initiallySelected;
      if (from && to) {
        return {
          from: safeFromAD(from),
          to: safeFromAD(to),
        };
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

      if (from && !to) {
        return isSameDay(from, date);
      } else if (to && !from) {
        return isSameDay(to, date);
      } else if (from && to) {
        return (
          (isAfter(date, from) && isBefore(date, to)) ||
          isSameDay(from, date) ||
          isSameDay(to, date)
        );
      }
    }
  }

  function getRangeValue(date) {
    const { from, to } = selected;
    if (!from || !to) return null;

    if (isSameDay(from, date) && isSameDay(to, date)) return null;
    else if (isSameDay(from, date)) return "rangeStart";
    else if (isSameDay(to, date)) return "rangeEnd";
    else if (isAfter(date, from) && isBefore(date, to)) return "rangeMiddle";

    return null;
  }

  function handleDayClick(date) {
    if (mode === "single") {
      const sameDay = selected && isSameDay(selected, date);

      setSelected(sameDay ? null : date);
      onSelect(sameDay ? null : date.toJsDate());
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
  const monthIndex = month.getMonth();
  const monthStartDayOfWeek = getMonthStartDayOfWeek(month);
  const dates = useMemo(() => getDatesOfMonth(month), [month]);
  const monthOptions = formatObj[nepaliCalendarLanguageCode]["month"]["long"];
  const yearOptions = useMemo(() => {
    // Clamp "current + 10" to the range the BS<->AD converter actually supports.
    const maxYear = EPOCH_YEAR + monthDaysMappings.length - 1;
    const toYear = Math.min(new NepaliDate().getYear() + 10, maxYear);
    const years = [];
    for (let y = EPOCH_YEAR; y <= toYear; y++) years.push(y);
    return years;
  }, []);

  useEffect(() => {
    if (mode === "single") {
      const selectedBSDate = safeFromAD(initiallySelected);

      setSelected(selectedBSDate);
      setMonth(selectedBSDate ?? new NepaliDate());
    } else if (mode === "range") {
      const { from, to } = initiallySelected;
      const fromBSDate = safeFromAD(from);
      const toBsDate = safeFromAD(to);

      fromBSDate && setMonth(fromBSDate);
      setSelected({ from: fromBSDate, to: toBsDate });
    }
  }, [initiallySelected, mode]);

  return (
    <div
      className={cn(
        "p-3 w-[280px] bg-secondary  rounded-4 border border-border shadow-4 font-normal",
        className,
      )}
    >
      <div className="space-y-2">
        <CalendarCaptionRow
          onPrevious={
            year === EPOCH_YEAR && monthIndex === 0 ? undefined : previousMonth
          }
          onNext={
            EPOCH_YEAR + monthDaysMappings.length - 1 === year
              ? undefined
              : nextMonth
          }
        >
          <select
            aria-label="Month"
            value={monthIndex}
            onChange={(e) =>
              setMonth(new NepaliDate(year, Number(e.target.value), 1))
            }
            className={cn(calendarDropdownClassName, monthDropdownClassName)}
          >
            {monthOptions.map((name, idx) => (
              <option key={idx} value={idx}>
                {name}
              </option>
            ))}
          </select>
          <select
            aria-label="Year"
            value={year}
            onChange={(e) =>
              setMonth(new NepaliDate(Number(e.target.value), monthIndex, 1))
            }
            className={cn(calendarDropdownClassName, yearDropdownClassName)}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </CalendarCaptionRow>

        {switchCalendarTypeButton && (
          <div className="flex justify-center">{switchCalendarTypeButton}</div>
        )}

        <div>
          <div className="grid grid-cols-7 py-2">
            {formatObj[nepaliCalendarLanguageCode]["day"]["short"].map(
              (weekName) => (
                <span
                  key={weekName}
                  className="text-default-secondary rounded-3 w-full flex items-center justify-center font-normal text-14"
                >
                  {weekName.slice(0, 2)}
                </span>
              ),
            )}
          </div>

          <div className="grid grid-cols-7">
            {year === EPOCH_YEAR && monthIndex === 0 ? (
              <span style={{ gridColumn: `span ${monthStartDayOfWeek}` }} />
            ) : null}

            {dates.map((date, idx) => {
              const disableDay =
                typeof disabled === "function"
                  ? disabled(date.toJsDate())
                  : disabled;

              const rangePosition =
                mode === "range" ? getRangeValue(date) : null;

              return (
                <span
                  key={idx}
                  disabled={disableDay}
                  onClick={() => {
                    if (disableDay) return;
                    handleDayClick(date);
                  }}
                  className={cn(
                    "cursor-pointer rounded-3 flex disabled:cursor-not-allowed items-center justify-center w-full aspect-square relative overflow-hidden p-0 font-normal text-center text-14",
                    !isSameMonth(month, date) && "text-disabled",
                    today && isToday(date)
                      ? "bg-surface-primary text-default"
                      : null,
                    isSelected(date) &&
                      "bg-fill-primary text-primary-on-bg-fill",
                    rangePosition === "rangeStart" && "rounded-r-none",
                    rangePosition === "rangeEnd" && "rounded-l-none",
                    rangePosition === "rangeMiddle" &&
                      "bg-surface-primary text-default rounded-none",
                    disableDay && "text-disabled cursor-not-allowed",
                  )}
                >
                  {date.format("D", nepaliCalendarLanguageCode)}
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

  const previousMonthDates = [];

  if (year === EPOCH_YEAR && month === 0) {
  } else {
    const [totalDaysInPreviousMonth] =
      monthDaysMappings[getYearIndex(previousYear)][previousMonthIndex];

    for (
      let date = totalDaysInPreviousMonth - monthStartDayOfWeek + 1;
      date <= totalDaysInPreviousMonth;
      date++
    ) {
      previousMonthDates.push(
        new NepaliDate(previousYear, previousMonthIndex, date),
      );
    }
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

  const maxYear = EPOCH_YEAR + monthDaysMappings.length - 1;
  const nextMonthDates = [];

  if (year === maxYear && month === 11) {
  } else {
    for (let date = 1; date <= totalNextMonthDateShown; date++) {
      nextMonthDates.push(new NepaliDate(nextYear, nextMonthIndex, date));
    }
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
