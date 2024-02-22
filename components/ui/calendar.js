"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "./button";
import { ChevronLeft, ChevronRight } from "../icons";

function Calendar({ className, classNames, showOutsideDays = true, ...props }) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "p-3 bg-background rounded-4 border border-soft shadow-4 font-normal",
        className
      )}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        nav_button_previous: "absolute left-2 border-border",
        nav_button_next: "absolute left-3 border-border",
        caption_label: "text-14 font-medium",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ intent: "outline" }),
          "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
        ),
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell:
          "text-default-secondary rounded-3 w-8 h-8 font-normal text-14",
        row: "flex w-full mt-2",
        cell: cn(
          "relative p-0 text-center text-12 focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-accent [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected].day-range-end)]:rounded-r-3",
          props.mode === "range"
            ? "[&:has(>.day-range-end)]:rounded-r-3 [&:has(>.day-range-start)]:rounded-l-3 first:[&:has([aria-selected])]:rounded-l-3 last:[&:has([aria-selected])]:rounded-r-3"
            : "[&:has([aria-selected])]:rounded-3"
        ),
        day: cn(
          buttonVariants({ intent: "plain" }),
          "h-8 w-8 p-0 font-normal text-default aria-selected:opacity-100"
        ),
        day_range_start: "day-range-start",
        day_range_end: "day-range-end",
        day_selected:
          "!bg-fill-primary text-primary-on-bg-fill hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
        day_today: "bg-surface-primary text-default",
        day_outside:
          "day-outside text-disabled aria-selected:bg-accent/50 aria-selected:text-disabled aria-selected:opacity-30",
        day_disabled: "text-disabled opacity-50",
        day_range_middle:
          "aria-selected:bg-surface-primary aria-selected:text-default",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ ...props }) => <ChevronLeft {...props} />,
        IconRight: ({ ...props }) => <ChevronRight {...props} />,
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
