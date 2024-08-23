import React, { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Button } from "./ui/button";
import { CalendarIcon } from "./icons";
import { CalendarRangePopover } from "./calendar-range-popover";
import { format, isSameYear } from "date-fns";
import { DATE_FILTERS } from "@/data/constants";
import {
  getDateRangeFromFilterKeyword,
  getFilterKeywordFromDateRange,
} from "@/utils";

function useDateRangeFilter({
  keyword = DATE_FILTERS.allDate,
  initialValue = { from: undefined, to: undefined },
} = {}) {
  const [selected, setSelected] = useState(() => {
    if (initialValue.from && initialValue.to) {
      return initialValue;
    }
    return getDateRangeFromFilterKeyword(keyword);
  });

  return [selected, setSelected];
}

function DateRangeFilter({ side, selected, onSelect, disabled = false }) {
  let dateToDisplay;

  const filterVal = getFilterKeywordFromDateRange(selected);

  if (filterVal) {
    dateToDisplay = filterVal;
  } else {
    const { from, to } = selected;
    const sameYear = isSameYear(from, to);
    const standardFormatStr = "MMM dd, yyyy";
    const fromFormatStr = sameYear ? "MMM dd" : standardFormatStr;
    dateToDisplay = `${format(from, fromFormatStr)}-${format(
      to,
      standardFormatStr
    )}`;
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
        <CalendarRangePopover selected={selected} onSelect={onSelect} />
      </PopoverContent>
    </Popover>
  );
}

export { useDateRangeFilter, DateRangeFilter };
