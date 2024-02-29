"use client";

import * as React from "react";
import {
  PopoverContent,
  Popover,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarRangePopover } from "@/components/calendar-range-popover";

export default function DemoPage() {
  const [dateDisplay, setDateDisplay] = React.useState("All Date");
  const [selectedRange, setSelectedRange] = React.useState({
    from: undefined,
    to: undefined,
  });

  return (
    <div className="p-6 text-center">
      <Popover>
        <PopoverTrigger asChild>
          <Button size="2" intent="outline">
            {dateDisplay ?? "Pick a Date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0 shadow-none">
          <CalendarRangePopover
            selected={selectedRange}
            onSelect={setSelectedRange}
            onDateDisplayChange={setDateDisplay}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
