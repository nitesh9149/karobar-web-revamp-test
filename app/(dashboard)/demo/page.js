"use client";
import * as React from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  ALL_DATE,
  CalendarRangePopover,
} from "@/components/calendar-range-popover";
import { Button } from "@/components/ui/button";

export default function DemoPage() {
  const [dateDisplay, setDateDisplay] = React.useState(ALL_DATE);
  const [selectedRange, setSelectedRange] = React.useState({
    from: undefined,
    to: undefined,
  });

  return (
    <div className="h-full text-center ">
      <Popover>
        <PopoverTrigger>
          <Button intent="outline" size="2">
            {dateDisplay}
          </Button>
        </PopoverTrigger>
        <PopoverContent>
          <CalendarRangePopover
            onDateDisplayChange={setDateDisplay}
            selected={selectedRange}
            onSelect={setSelectedRange}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
