"use client";
import { UnfoldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  SearchInput,
  SearchInputWithTransactionTracking,
} from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DateRangeFilterWithTransactionTracking } from "@/components/date-range-filter";
import mixpanel from "@/lib/mixpanel";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";

const statusOptions = [
  {
    label: "All Status",
    value: "all",
  },
  {
    label: "Paid",
    value: "paid",
  },
  {
    label: "Unpaid",
    value: "unpaid",
  },
  {
    label: "Partially Paid",
    value: "partial",
  },
];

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
  status,
  setStatus,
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
            size="slim"
            value={searchTerm}
            onValueChange={setSearchTerm}
            placeholder="Search invoices..."
          />
        </div>
        <div className="flex flex-wrap gap-3 flex-1">
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value);
              mixpanel.trackViewTransactionFilters({
                status: value,
                type: TRANSACTION_TYPE.purchaseReturn,
              });
            }}
          >
            <SelectTrigger intent="outline">
              <SelectValue placeholder="Stock">
                {statusOptions.find((option) => option.value === status)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map(({ label, value }) => (
                <SelectItemWithItemText key={label} value={value}>
                  {label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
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
                  mixpanel.trackViewTransactionFilters({
                    sort_by: value,
                    type: TRANSACTION_TYPE.purchaseReturn,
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
export { Filter, sortByOptions, statusOptions };
