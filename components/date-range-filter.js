import React, { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Button } from "./ui/button";
import { CalendarIcon } from "./icons";
import { ALL_DATE, CalendarRangePopover } from "./calendar-range-popover";

function DateRangeFilter({
  side,
  selected,
  onSelect,
  initialDate = ALL_DATE,
  disabled = false,
} = {}) {
  const [dateDisplay, setDateDisplay] = useState(initialDate);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          size="2"
          intent="outline"
          iconEnd={CalendarIcon}
          disabled={disabled}
          className="text-default-secondary font-normal h-9"
        >
          {dateDisplay}
        </Button>
      </PopoverTrigger>
      <PopoverContent side={side} className="shadow-none p-0">
        <CalendarRangePopover
          selected={selected}
          onSelect={onSelect}
          onDateDisplayChange={setDateDisplay}
        />
      </PopoverContent>
    </Popover>
  );
}

export { DateRangeFilter };
