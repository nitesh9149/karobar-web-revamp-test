"use client";
import { CategoryIcon, UnfoldIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { SearchInputWithTransactionTracking } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectSeparator,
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
import { useAllIncomeExpenseCategories } from "@/features/income-expense/queries-mutations";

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
  type,
  paymentMethods,
  selectedPaymentMode,
  setSelectedPaymentMode,
  searchTerm,
  setSearchTerm,
  selectedDate,
  setSelectedDate,
  sortBy,
  setSortBy,
  category,
  setCategory,
}) {
  const { data: categories } = useAllIncomeExpenseCategories({
    params: {
      type: type,
    },
  });
  return (
    <div className="mt-8">
      <div className="flex md:flex-row flex-col flex-wrap gap-3">
        <div className="w-full md:max-w-[326px]">
          <SearchInputWithTransactionTracking
            value={searchTerm}
            size="slim"
            onValueChange={setSearchTerm}
            placeholder={`Search ${type}s...`}
          />
        </div>
        <div className="flex flex-wrap gap-3 flex-1">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger intent="outline" className="max-w-[200px]">
              <SelectValue placeholder="All Categories">
                {categories?.find((option) => option.value === category)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent
              fixedContent={
                <div className="pb-2">
                  <SelectSeparator />
                  <div className="flex px-2 items-center justify-center">
                    <ButtonLink
                      href={`/settings/feature-settings/transactions/manage-${type}-categories`}
                      intent="ghost"
                      className="w-full text-14"
                      iconStart={CategoryIcon}
                    >
                      Manage Categories
                    </ButtonLink>
                  </div>
                </div>
              }
              className="max-w-[250px]"
            >
              <SelectItemWithItemText value="all">
                All Category
              </SelectItemWithItemText>
              {categories?.map(({ name, idx }) => (
                <SelectItemWithItemText
                  className="break-all"
                  key={idx}
                  value={idx}
                >
                  {name}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={selectedPaymentMode}
            onValueChange={setSelectedPaymentMode}
          >
            <SelectTrigger
              aria-description="Filter List Based on Payment Mode"
              intent="outline"
              size="1"
              className="max-w-[200px]"
            >
              <SelectValue placeholder="Payment Methods" />
            </SelectTrigger>
            <SelectContent className="max-w-[250px]">
              <SelectItemWithItemText value="all">
                All Payment Modes
              </SelectItemWithItemText>
              {paymentMethods?.map(({ idx, account_name }) => (
                <SelectItemWithItemText
                  className="break-all"
                  key={idx}
                  value={idx}
                >
                  {account_name}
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
export { Filter, sortByOptions };
