import { Button } from "@/components/ui/button";
import { Form, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { DatePicker } from "@/components/ui/input";
import { Page } from "@/components/ui/page";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useForm } from "react-hook-form";

export default function Demo2() {
  const dateFormatter = useDateFormatter();
  const form = useForm({
    defaultValues: {
      date: null,
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  const date = form.watch("date");
  return (
    <Page>
      <p>The date is {dateFormatter(date)}</p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <DatePicker date={field.value} setDate={field.onChange} />
              </FormItem>
            )}
          />
          <Button type="submit">Submit</Button>
        </form>
      </Form>
    </Page>
  );
}

DashboardLayoutWrapper(Demo2);
