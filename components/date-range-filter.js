import React, { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Button } from "./ui/button";
import { CalendarIcon } from "./icons";
import { CalendarRangeWithKeywords } from "./calendar-range-with-keywords";
import { isSameYear } from "date-fns";
import { DATE_FILTERS } from "@/data/constants";
import {
  getDateRangeFromFilterKeyword,
  getFilterKeywordFromDateRange,
} from "@/utils";
import { useUserStore } from "@/stores/user";
import { calendarTypes } from "@/config/region";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import mixpanel from "@/lib/mixpanel";

function useDateRangeFilter({
  keyword = DATE_FILTERS.allDate,
  initialValue = { from: undefined, to: undefined },
} = {}) {
  const calendarType = useUserStore((state) => state.preferences.calendarType);

  const [selected, setSelected] = useState(() => {
    if (initialValue.from && initialValue.to) {
      return initialValue;
    }

    return getDateRangeFromFilterKeyword(keyword, calendarType);
  });

  return [selected, setSelected];
}

function DateRangeFilter({ side, selected, onSelect, disabled = false }) {
  const dateFormatter = useDateFormatter();
  const calendarType = useUserStore((state) => state.preferences.calendarType);
  const filterVal = getFilterKeywordFromDateRange(selected, calendarType);

  let dateToDisplay;

  if (filterVal) {
    dateToDisplay = filterVal;
  } else {
    const isNepaliCalendar = calendarType === calendarTypes.bs;
    const { from, to } = selected;
    const sameYear = isSameYear(from, to);
    const standardFormatStr = isNepaliCalendar
      ? "MMM DD, YYYY"
      : "MMM dd, yyyy";
    const fromFormatStr = sameYear
      ? isNepaliCalendar
        ? "MMM DD"
        : "MMM dd"
      : standardFormatStr;

    dateToDisplay = `${dateFormatter(from, {
      turnOffMapping: true,
      formatStr: fromFormatStr,
    })}- ${dateFormatter(to, {
      formatStr: standardFormatStr,
      turnOffMapping: true,
    })}`;
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          size="2"
          intent="outline"
          iconEnd={CalendarIcon}
          disabled={disabled}
          className="text-default-secondary font-normal h-9 disabled:hover:text-default-secondary"
        >
          {dateToDisplay}
        </Button>
      </PopoverTrigger>
      <PopoverContent side={side} className="shadow-none p-0">
        <CalendarRangeWithKeywords selected={selected} onSelect={onSelect} />
      </PopoverContent>
    </Popover>
  );
}

function DateRangeFilterWithTransactionTracking({
  side,
  selected,
  onSelect,
  disabled = false,
}) {
  return (
    <DateRangeFilter
      side={side}
      selected={selected}
      onSelect={(dateRange) => {
        onSelect(dateRange);
        mixpanel.trackFilterTransactionByDate(dateRange);
      }}
      disabled={disabled}
    />
  );
}

export {
  useDateRangeFilter,
  DateRangeFilter,
  DateRangeFilterWithTransactionTracking,
};
