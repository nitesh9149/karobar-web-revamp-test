"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";

function Calendar({ className, classNames, showOutsideDays = true, ...props }) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "p-3 bg-background rounded-4 border border-border shadow-4 font-normal",
        className
      )}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-14 text-default font-medium",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          "text-icon-active rounded-3 border border-border flex items-center justify-center h-9 w-9 p-0"
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",

        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell:
          "text-default-secondary rounded-3 w-8 h-8 font-normal text-14",

        row: "flex w-full mt-2",
        cell: cn(
          "relative overflow-hidden p-0 text-center text-14 focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-surface-primary [&:has([aria-selected].day-outside)]:bg-surface-primary [&:has([aria-selected].day-range-end)]:rounded-r-3",
          props.mode === "range"
            ? "[&:has(>.day-range-end)]:rounded-r-3 [&:has(>.day-range-start)]:!bg-fill-primary [&:has(>.day-range-start)]:!text-primary-on-bg-fill [&:has(>.day-range-start)]:rounded-l-3 first:[&:has([aria-selected])]:rounded-l-3 last:[&:has([aria-selected])]:rounded-r-3"
            : "[&:has([aria-selected])]:rounded-3"
        ),

        day: cn("h-8 w-8 p-0 font-normal aria-selected:opacity-100"),
        day_range_start: "day-range-start",
        day_range_end: "day-range-end",
        day_selected:
          "bg-fill-primary text-primary-on-bg-fill hover:bg-fill-primary-hover  focus:bg-fill-primary focus:text-primary-on-bg-fill",
        day_today: "bg-surface-primary text-default",
        day_outside:
          "day-outside text-disabled aria-selected:bg-accent/50 aria-selected:text-muted-foreground aria-selected:opacity-30",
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

Calendar.displayName = "Calendar";

export { Calendar };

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
      className={cn("text-icon-active", className)}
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
