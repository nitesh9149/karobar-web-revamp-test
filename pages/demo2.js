import { Calendar } from "@/components/ui/calendar";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useState } from "react";

export default function Demo2() {
  const [date, setDate] = useState("2024-10-06T07:22:53.947989Z");

  return (
    <Page>
      <Calendar mode="single" selected={date} onSelect={setDate} />
    </Page>
  );
}

DashboardLayoutWrapper(Demo2);
