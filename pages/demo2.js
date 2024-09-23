import { Form, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { DatePicker } from "@/components/ui/input";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useForm } from "react-hook-form";

export default function Demo2() {
  const form = useForm({
    defaultValues: {
      date: null,
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <Page>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            name="date"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <DatePicker date={field.value} setDate={field.onChange} />
              </FormItem>
            )}
          />
        </form>
      </Form>
    </Page>
  );
}

DashboardLayoutWrapper(Demo2);
