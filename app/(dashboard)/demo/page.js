"use client";
import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import {
  PopoverContent,
  Popover,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { TransparentInput } from "@/components/ui/input";
import { format } from "date-fns";

const regex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[1-2][0-9]|3[0-1])$/;

function formatCalendarInput(date, focus) {
  return format(date, focus ? "yyyy-MM-dd" : "MMMM dd, yyyy");
}

export default function DemoPage() {
  const [startDateFocus, setStartDateFocus] = React.useState(false);
  const [endDateFocus, setEndDateFocus] = React.useState(false);
  const [startDate, setStartDate] = React.useState(new Date());
  const [endDate, setEndDate] = React.useState(new Date());
  const [range, setRange] = React.useState({ from: null, to: null });

  return (
    <div className="p-6 text-center">
      <Popover>
        <PopoverTrigger asChild>
          <Button intent="outline">Pick a Date</Button>
        </PopoverTrigger>
        <PopoverContent className="p-0 shadow-none">
          <div className="rounded-4 bg-secondary border border-soft flex">
            <div className="border-r border-soft flex-shrink-0"></div>
            <div className="w-full p-3 space-y-3">
              <div className="flex items-center gap-2">
                <TransparentInput
                  size="slim"
                  placeholder="YYYY-MM-DD"
                  onFocus={() => setStartDateFocus(true)}
                  onBlur={() => setStartDateFocus(false)}
                  value={formatCalendarInput(startDate, startDateFocus)}
                  onChange={(e) => {
                    const nextValue = sanitizeInput(e.target.value);
                    setStartDate(nextValue);
                  }}
                />
                <div className="flex-shrink-0">
                  <RangeSeperator />
                </div>

                <TransparentInput
                  size="slim"
                  placeholder="YYYY-MM-DD"
                  onFocus={() => setEndDateFocus(true)}
                  onBlur={() => setEndDateFocus(false)}
                  value={formatCalendarInput(endDate, endDateFocus)}
                  onChange={(e) => {
                    const nextValue = sanitizeInput(e.target.value);
                    setEndDate(nextValue);
                  }}
                />
              </div>
              <div className="w-full">
                <Calendar
                  mode="range"
                  selected={range}
                  onSelect={(date) => {
                    const { from, to } = date;

                    if (from) {
                      setStartDate(from);
                    }

                    if (to) {
                      setEndDate(to);
                    }

                    setRange(date);
                  }}
                  className="border-soft bg-inherit shadow-none"
                />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

function RangeSeperator() {
  return (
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
  );
}

function sanitizeInput(inputValue) {
  var regex = /[0-9\-]/g;
  var sanitizedValue = inputValue.match(regex);
  sanitizedValue = sanitizedValue ? sanitizedValue.join("") : "";
  return sanitizedValue;
}
