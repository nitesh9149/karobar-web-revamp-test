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
import { useTranslation } from "@/lib/next-i18next";

type DateRange = { from?: Date; to?: Date };

interface FilterProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  selectedDate: DateRange;
  setSelectedDate: (value: DateRange) => void;
  sortBy: string;
  setSortBy: (value: string) => void;
}

// An order carries no paid / unpaid / partially paid status, so unlike the
// invoice lists there is no status filter here.
function Filter({
  searchTerm,
  setSearchTerm,
  selectedDate,
  setSelectedDate,
  sortBy,
  setSortBy,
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
export { Filter, sortByOptions };
