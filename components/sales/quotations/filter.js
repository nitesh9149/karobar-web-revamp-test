"use client";
import { UnfoldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { DateRangeFilter } from "@/components/date-range-filter";

const sortByOptions = [
  {
    label: "Latest",
    value: "latest",
  },
  {
    label: "Oldest",
    value: "oldest",
  },
  {
    label: "Amount: Low to High",
    value: "low",
  },

  {
    label: "Amount: High to Low",
    value: "high",
  },
];

function Filter() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  return (
    <div className="mt-8">
      <div className="flex md:flex-row flex-col flex-wrap gap-3">
        <div className="w-full md:max-w-[326px]">
          <SearchInput
            value={searchTerm}
            size="slim"
            onValueChange={setSearchTerm}
            placeholder="Search quotation..."
          />
        </div>
        <div className="flex flex-wrap gap-3 flex-1">
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="md:ml-auto"
                size="2"
                intent="outline"
                iconStart={UnfoldIcon}
              >
                Sort By
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-52" align="end">
              <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
                {sortByOptions.map(({ label, value }) => (
                  <DropdownMenuRadioItem key={label} value={value}>
                    {label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
export { Filter };
