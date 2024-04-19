"use client";
import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateRangeFilter } from "@/components/date-range-filter";
import { useState } from "react";

function Filter() {
  const [searchTerm, setSearchTerm] = useState("");
  const [period, setPeriod] = useState(periodOptions[0].value);
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  return (
    <>
      <div className="flex md:flex-row flex-col flex-wrap gap-3">
        <div className="w-full md:max-w-[326px]">
          <SearchInput
            value={searchTerm}
            size="slim"
            onValueChange={setSearchTerm}
            placeholder="Search reminder..."
          />
        </div>
        <div className="flex flex-wrap gap-3 flex-1">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="Reminder Period">
                {periodOptions.find((option) => option.value === period)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {periodOptions.map(({ label, value }) => (
                <SelectItemWithItemText key={label} value={value}>
                  {label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
      </div>
    </>
  );
}
const periodOptions = [
  {
    label: "One Time",
    value: "onetime",
  },
  {
    label: "Daily",
    value: "daily",
  },
  {
    label: "Weekly",
    value: "weekly",
  },
];
export { Filter };
