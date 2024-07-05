import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input, PositiveDecimalInput } from "@/components/ui/input";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const regex = /^\d{1,8}(\.\d{1,2})?$/;

export default function DemoPage() {
  const form = useForm({
    resolver: zodResolver(
      z.object({
        input1: z
          .string()
          .min(1, "Please enter  input1")
          .regex(regex, { message: "Invalid Data" }),
        input2: z
          .string()
          .min(1, "Please enter  input2")
          .regex(regex, { mesage: "Invalid Data" }),
      })
    ),
    defaultValues: {
      input1: "",
      input2: "",
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <Page>
      <div className="space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              name="input1"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Input 1</FormLabel>
                  <FormControl>
                    <select readOnly>
                      <option>nice</option>
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="input2"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Input 2</FormLabel>
                  <FormControl>
                    <PositiveDecimalInput {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit">Submit</Button>
          </form>
        </Form>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(DemoPage);
