import { useState } from "react";
import { DateRangeFilter } from "@/components/date-range-filter";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

export default function Demo2() {
  const [date, setDate] = useState({ from: undefined, to: undefined });

  return (
    <Page>
      <DateRangeFilter selected={date} onSelect={setDate} />
    </Page>
  );
}

DashboardLayoutWrapper(Demo2);
