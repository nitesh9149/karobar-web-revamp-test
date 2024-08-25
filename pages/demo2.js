import { DateRangeFilter } from "@/components/date-range-filter";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useState } from "react";

export default function Demo2() {
  const [date, setDate] = useState({ from: undefined, to: undefined });

  return (
    <Page>
      <DateRangeFilter selected={date} onSelect={setDate} />
      <p>{JSON.stringify(date)}</p>
    </Page>
  );
}

DashboardLayoutWrapper(Demo2);
