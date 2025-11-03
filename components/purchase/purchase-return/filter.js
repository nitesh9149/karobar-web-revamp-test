import { UnfoldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { SearchInputWithTransactionTracking } from "@/components/ui/input";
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
import { useTranslation } from "next-i18next";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";

const statusOptions = [
  {
    label: "allStatus",
    value: "all",
  },
  {
    label: "paid",
    value: "paid",
  },
  {
    label: "unpaid",
    value: "unpaid",
  },
  {
    label: "partiallyPaid",
    value: "partial",
  },
];

const sortByOptions = [
  {
    label: "latest",
    value: "-date",
  },
  {
    label: "oldest",
    value: "date",
  },
  {
    label: "amountLowToHigh",
    value: "total_amount",
  },

  {
    label: "amountHighToLow",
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
  const { t } = useTranslation();
  return (
    <div className="mt-8">
      <div className="flex md:flex-row flex-col flex-wrap gap-3">
        <div className="w-full md:max-w-[326px]">
          <SearchInputWithTransactionTracking
            size="slim"
            value={searchTerm}
            onValueChange={setSearchTerm}
            placeholder={`${t("searchInvoices")}...`}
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
                {t(
                  statusOptions.find((option) => option.value === status)
                    ?.label,
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map(({ label, value }) => (
                <SelectItemWithItemText key={label} value={value}>
                  {t(label)}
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
                {t("sortBy")}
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
                    {t(label)}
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
