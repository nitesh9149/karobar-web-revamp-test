import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateRangeFilter } from "@/components/date-range-filter";
import { useTranslation } from "next-i18next";

function Filter({
  searchTerm,
  setSearchTerm,
  period,
  setPeriod,
  selectedDate,
  setSelectedDate,
}) {
  const { t } = useTranslation();
  return (
    <>
      <div className="flex md:flex-row flex-col flex-wrap gap-3">
        <div className="w-full md:max-w-[326px]">
          <SearchInput
            value={searchTerm}
            size="slim"
            onValueChange={setSearchTerm}
            placeholder={`${t("searchReminder")}...`}
          />
        </div>

        {/* <div className="flex flex-wrap gap-3 flex-1">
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
          <DateRangeFilter
            side="left"
            selected={selectedDate}
            onSelect={setSelectedDate}
          />
        </div> */}
      </div>
    </>
  );
}
const periodOptions = [
  {
    label: "One Time",
    value: "once",
  },
  // {
  //   label: "Daily",
  //   value: "daily",
  // },
  // {
  //   label: "Weekly",
  //   value: "weekly",
  // },
];
export { Filter };
