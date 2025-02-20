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
import { useTranslation } from "next-i18next";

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
            value={searchTerm}
            size="slim"
            onValueChange={setSearchTerm}
            placeholder={`${t("searchQuotation")}...`}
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
                {t("sortBy")}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-52" align="end">
              <DropdownMenuRadioGroup
                value={sortBy}
                onValueChange={(value) => {
                  setSortBy(value);
                  mixpanel.trackViewTransactionFilters({
                    type: "quotation",
                    sort_by: value,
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
export { Filter, sortByOptions };
