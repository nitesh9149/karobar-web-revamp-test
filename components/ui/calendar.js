import * as React from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/utils";
import { buttonVariants } from "./button";

function Calendar({
  className,
  onSelect,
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
      onSelect={(date) => {
        const currentDateAndTime = new Date();

        const dateWithTimeAttached = new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          currentDateAndTime.getHours(),
          currentDateAndTime.getMinutes(),
          currentDateAndTime.getSeconds(),
          currentDateAndTime.getMilliseconds()
        );

        onSelect(dateWithTimeAttached);
      }}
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

export { Calendar };

// Icon's specific to calendar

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
