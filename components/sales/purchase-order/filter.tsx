import { DateRangeFilterWithTransactionTracking } from "@/components/date-range-filter";
import { UnfoldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SearchInputWithTransactionTracking } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/lib/next-i18next";

type DateRange = { from?: Date; to?: Date };

interface FilterProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  selectedDate: DateRange;
  setSelectedDate: (value: DateRange) => void;
  sortBy: string;
  setSortBy: (value: string) => void;
  status: string;
  setStatus: (value: string) => void;
}

function Filter({
  searchTerm,
  setSearchTerm,
  selectedDate,
  setSelectedDate,
  sortBy,
  setSortBy,
  status,
  setStatus,
}: FilterProps) {
  const { t } = useTranslation();
  return (
    <div className="mt-8">
      <div className="flex md:flex-row flex-col flex-wrap gap-3">
        <div className="w-full md:max-w-[326px]">
          <SearchInputWithTransactionTracking
            size="slim"
            value={searchTerm}
            onValueChange={setSearchTerm}
            placeholder={`${t("searchPurchaseOrder")}...`}
          />
        </div>

        <div className="flex flex-wrap gap-3 flex-1">
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value);
            }}
          >
            <SelectTrigger intent="outline">
              <SelectValue placeholder="Stock">
                {t(
                  statusOptions.find((option) => option.value === status)
                    ?.label ?? "",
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
            side="bottom"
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
export { Filter, statusOptions, sortByOptions };
