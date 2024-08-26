import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { Form, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { DatePicker } from "@/components/ui/input";
import { Page } from "@/components/ui/page";
import { DATE_FILTERS } from "@/data/constants";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useForm } from "react-hook-form";

export default function Demo2() {
  const [date, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const form = useForm({
    defaultValues: {
      date: new Date(),
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <Page>
      <div className="flex flex-col gap-4">
        <DateRangeFilter selected={date} onSelect={setSelectedDate} />

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              name="date"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date: </FormLabel>
                  <DatePicker date={field.value} setDate={field.onChange} />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(Demo2);
