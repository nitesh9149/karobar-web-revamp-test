import { DATE_FILTERS } from "@/components/calendar-range-popover";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

export default function Demo2() {
  const [date, setDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.lastMonth,
  });

  return (
    <Page>
      <DateRangeFilter selected={date} onSelect={setDate} />
      <p>{JSON.stringify(date)}</p>
    </Page>
  );
}

DashboardLayoutWrapper(Demo2);
