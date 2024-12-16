"use client";
import { UnfoldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { SearchInputWithTransactionTracking } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DateRangeFilterWithTransactionTracking } from "@/components/date-range-filter";
import mixpanel from "@/lib/mixpanel";
import { TRANSACTION_TYPE } from "@/data/constants";

const sortByOptions = [
  {
    label: "Latest",
    value: "-date",
  },
  {
    label: "Oldest",
    value: "date",
  },
  {
    label: "Amount: Low to High",
    value: "total_amount",
  },

  {
    label: "Amount: High to Low",
    value: "-total_amount",
  },
];

function Filter({
  searchTerm,
  setSearchTerm,
  sortBy,
  setSortBy,
  selectedDate,
  setSelectedDate,
}) {
  return (
    <div className="mt-8">
      <div className="flex md:flex-row flex-col flex-wrap gap-3">
        <div className="w-full md:max-w-[326px]">
          <SearchInputWithTransactionTracking
            value={searchTerm}
            size="slim"
            onValueChange={setSearchTerm}
            placeholder="Search quotation..."
          />
        </div>
        <div className="flex flex-wrap gap-3 flex-1">
          <DateRangeFilterWithTransactionTracking
            selected={selectedDate}
            onSelect={setSelectedDate}
          />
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
              <DropdownMenuRadioGroup
                value={sortBy}
                onValueChange={(value) => {
                  setSortBy(value);

                  mixpanel.trackViewTransactionAction({
                    type: TRANSACTION_TYPE.quotation,
                    sort_by: value,
                  });
                }}
              >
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
export { Filter, sortByOptions };
