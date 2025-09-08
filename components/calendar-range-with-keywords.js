import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PopoverClose } from "./ui/popover";
import { Button } from "./ui/button";
import { Calendar } from "./ui/calendar";
import { cn } from "@/utils";
import { DATE_FILTERS } from "@/data/constants";
import { isAfter, isBefore, isSameDay, isValid, parse } from "date-fns";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { CalendarTypeEnum, DateFormatEnum } from "@/config/region";
import NepaliDate from "nepali-date-converter";
import { formatObj } from "nepali-date-converter/dist/lib/nepali-date-helper";
import { useTranslation } from "@/lib/next-i18next";
import { useDateRangeFromKeyword } from "@/hooks/use-date-range-from-keyword";
import { useKeywordFromDateRange } from "@/hooks/use-keyword-from-date-range";
import { useUserCountry } from "@/hooks/use-user-country";
import FiscalYearTypeEnum from "@/config/region/fiscal-year-type";

function CalendarRangeWithKeywords({
  selected,
  onSelect,
  showFiscalYear,
  removeAllDateOption = false,
}) {
  const { t } = useTranslation();
  const dateFormatter = useDateFormatter();
  const [selectedRange, setSelectedRange] = useState(selected);

  const { calendarType } = useUserStore(
    useShallow((state) => ({
      dateFormat: state.preferences.dateFormat,
      calendarType: state.preferences.calendarType,
    })),
  );

  const getDateRangeFromKeyword = useDateRangeFromKeyword();

  const _filter = useKeywordFromDateRange(selectedRange);

  const filter =
    _filter === DATE_FILTERS.thisFiscalYear && !showFiscalYear
      ? undefined
      : _filter;

  const [month, setMonth] = useState(() => {
    const { from, to } = selectedRange;
    return from ?? to ?? new Date();
  });

  const [fromValue, setFromValue] = useState(selectedRange.from ?? "");
  const [toValue, setToValue] = useState(selectedRange.to ?? "");

  function handleCalendarRange(range) {
    const newRange = { from: range?.from, to: range?.to };

    if (newRange?.from) {
      setFromValue(newRange.from);
    } else {
      setFromValue("");
    }

    if (newRange?.to) {
      setToValue(newRange.to);
    } else {
      setToValue("");
    }

    setSelectedRange(newRange);
  }

  function onFromInputChange(value) {
    let parsedDate;

    if (value instanceof Date) {
      parsedDate = value;
    }

    if (typeof value === "string") {
      if (CalendarTypeEnum.bs === calendarType) {
        parsedDate = nepaliDateParser(value);
      } else {
        parsedDate = parse(value, DateFormatEnum.yyyymmddHyphen, new Date());
      }
    }

    if (isValid(parsedDate)) {
      if (!selectedRange.to) {
        setSelectedRange({ ...selectedRange, from: parsedDate });
        setMonth(parsedDate);
      } else if (
        isBefore(parsedDate, selectedRange.to) ||
        isSameDay(parsedDate, selectedRange.to)
      ) {
        setMonth(parsedDate);
        setSelectedRange({ ...selectedRange, from: parsedDate });
      }
    }

    setFromValue(value);
  }

  function onToInputChange(value) {
    let parsedDate;

    if (value instanceof Date) {
      parsedDate = value;
    }

    if (typeof value === "string") {
      if (calendarType === CalendarTypeEnum.bs) {
        parsedDate = nepaliDateParser(value);
      } else {
        parsedDate = parse(value, DateFormatEnum.yyyymmddHyphen, new Date());
      }
    }

    if (isValid(parsedDate)) {
      if (!selectedRange.from) {
        setSelectedRange({
          ...selectedRange,
          from: parsedDate,
          to: parsedDate,
        });
        setMonth(parsedDate);
        setFromValue(dateFormatter(parsedDate));
      } else if (
        isAfter(parsedDate, selectedRange.from) ||
        isSameDay(parsedDate, selectedRange.from)
      ) {
        setSelectedRange({
          ...selectedRange,
          to: parsedDate,
        });
      }
    }
    setToValue(value);
  }

  function updateCalendarFilterWithRange(filterKeyword) {
    const { from, to } = getDateRangeFromKeyword(filterKeyword);

    if (from) {
      setMonth(from);
    }

    setFromValue(from ?? "");
    setToValue(to ?? "");
    setSelectedRange({ from, to });
  }

  function handleApply() {
    onSelect(selectedRange);
  }

  let isApplyDisabled;

  const { from, to } = selectedRange;

  if (!from && !to) {
    isApplyDisabled = false;
  } else if (from && !to) {
    isApplyDisabled = true;
  } else if (to && !from) {
    isApplyDisabled = true;
  }

  return (
    <div className="rounded-4 bg-background border border-soft ">
      <div className="grid grid-cols-[154px_1fr]">
        <div className="p-2 border-r basis-[154px] border-soft">
          <CalendarRangeKeywords
            selectedKeyword={filter}
            showFiscalYear={showFiscalYear}
            onKeywordSelect={updateCalendarFilterWithRange}
            removeAllDateOption={removeAllDateOption}
          />
        </div>

        <div className="w-full p-3 space-y-3">
          <div className="flex items-end gap-2">
            <DateInput
              value={fromValue}
              range={selectedRange}
              onChange={onFromInputChange}
            />

            <div className="flex-shrink-0 pb-2">
              {/* arrow right icon */}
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
            </div>

            <DateInput
              endDate
              range={selectedRange}
              value={toValue}
              onChange={onToInputChange}
            />
          </div>

          <div className="w-full">
            <Calendar
              mode="range"
              today={false}
              selected={selectedRange}
              onSelect={handleCalendarRange}
              month={month}
              onMonthChange={setMonth}
              className="w-full border-soft bg-inherit shadow-none"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-soft py-4 px-4 flex justify-end gap-x-3">
        <PopoverClose asChild>
          <Button size="2" intent="outline">
            {t("cancel")}
          </Button>
        </PopoverClose>
        <PopoverClose asChild>
          <Button onClick={handleApply} disabled={isApplyDisabled} size="2">
            {t("apply")}
          </Button>
        </PopoverClose>
      </div>
    </div>
  );
}

function CalendarRangeKeywords({
  selectedKeyword,
  onKeywordSelect,
  showFiscalYear,
  removeAllDateOption = false,
}) {
  const { t } = useTranslation();

  const country = useUserCountry();

  const dateFilters = Object.values(DATE_FILTERS).filter((keyword) => {
    if (keyword === DATE_FILTERS.thisFiscalYear) {
      return showFiscalYear;
    } else if (
      keyword === DATE_FILTERS.thisYear &&
      country.fiscalYearType === FiscalYearTypeEnum.calendarYear
    ) {
      return !showFiscalYear;
    }
    return true;
  });

  const modifiedDateFilters = { ...dateFilters };
  if (removeAllDateOption) {
    delete modifiedDateFilters.allDate;
  }

  return (
    <ul>
      {modifiedDateFilters.map((rangeKeyword) => {
        const active = rangeKeyword === selectedKeyword;
        return (
          <li key={rangeKeyword}>
            <Button
              intent="ghost"
              size="2"
              onClick={() => onKeywordSelect(rangeKeyword)}
              className={cn(
                "relative py-2 pl-[30px] pr-1.5 w-full justify-start",
                active ? "font-medium" : "font-normal",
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
              {t(rangeKeyword)}
            </Button>
          </li>
        );
      })}
    </ul>
  );
}

function DateInput({ range, value, onChange, endDate = false, ...props }) {
  const [focus, setFocus] = useState(false);
  const dateFormatter = useDateFormatter();

  const { calendarType } = useUserStore(
    useShallow((state) => ({
      dateFormat: state.preferences.dateFormat,
      calendarType: state.preferences.calendarType,
    })),
  );

  const isNepaliCalendar = CalendarTypeEnum.bs === calendarType;

  const formatStr = focus ? DateFormatEnum.yyyymmddHyphen : undefined;
  const nepaliCalendarLanguageCode = focus ? "en" : undefined;

  const formattedValue =
    value instanceof Date
      ? dateFormatter(value, { formatStr, nepaliCalendarLanguageCode })
      : value;

  return (
    <Label className="flex flex-col gap-y-0">
      <Input
        intent="transparent"
        size="slim"
        placeholder="YYYY-MM-DD"
        className="max-w-[120px]"
        value={formattedValue}
        onFocus={() => setFocus(true)}
        onBlur={() => {
          let parsedDate;

          if (value instanceof Date) {
            parsedDate = value;
          }

          if (typeof value === "string") {
            if (isNepaliCalendar) {
              parsedDate = nepaliDateParser(value);
            } else {
              parsedDate = parse(
                value,
                DateFormatEnum.yyyymmddHyphen,
                new Date(),
              );
            }
          }

          const customValidation = endDate
            ? isAfter(parsedDate, range.from)
            : isBefore(parsedDate, range.to);

          if (isValid(parsedDate) && customValidation) {
            onChange(parsedDate);
          } else {
            const date = endDate ? range.to : range.from;
            // if there is not any date selected as a range
            // then just default to empty string
            onChange(date ?? "");
          }
          setFocus(false);
        }}
        onChange={(event) => onChange(event.target.value)}
        {...props}
      />
    </Label>
  );
}

export { CalendarRangeWithKeywords };

// It parses the data string and return Date Object
function nepaliDateParser(dateString) {
  try {
    const monthShort = formatObj["en"]["month"]["short"];

    const patterns = {
      yyyyMmmDd: /(\d{4})\s([A-Za-z]{3})\s(\d{1,2})/, // YYYY MMM DD
      ddMmmYyyy: /(\d{1,2})\s([A-Za-z]{3})\s(\d{4})/, // DD MMM YYYY
      mmmDdYyyy: /([A-Za-z]{3})\s(\d{1,2}),\s(\d{4})/, // MMM DD, YYYY
    };

    let match;

    if ((match = dateString.match(patterns.yyyyMmmDd))) {
      return new NepaliDate(
        parseInt(match[1], 10),
        monthShort.indexOf(match[2]),
        parseInt(match[3], 10),
      ).toJsDate();
    } else if ((match = dateString.match(patterns.ddMmmYyyy))) {
      return new NepaliDate(
        parseInt(match[3], 10),
        monthShort.indexOf(match[2]),
        parseInt(match[1], 10),
      ).toJsDate();
    } else if ((match = dateString.match(patterns.mmmDdYyyy))) {
      return new NepaliDate(
        parseInt(match[3], 10),
        monthShort.indexOf(match[1]),
        parseInt(match[2], 10),
      ).toJsDate();
    }

    return NepaliDate.parse(dateString).toJsDate();
  } catch (error) {
    // nepali-date-converter parse throws error when there is no matching patterns
    // Don't want to throw an error when there is not matching patterns just return an invalid
    // date value
    const invalidDate = new Date("");
    return invalidDate;
  }
}
