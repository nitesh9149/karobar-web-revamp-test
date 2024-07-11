import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DatePicker, Input } from "@/components/ui/input";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

export default function DemoPage() {
  const form = useForm({
    resolver: zodResolver(
      z.object({
        amount: z.coerce.number(),
      })
    ),
    defaultValues: {
      amount: "",
      date: new Date(),
    },
  });

  return (
    <Page>
      <PageHeader title="Demo" />
      <Form {...form}>
        <form
          className="py-6 space-y-6"
          onSubmit={form.handleSubmit((values) => console.log(values))}
        >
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
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Total Amount</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    placeholder="Enter total Amount"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit">Submit</Button>
        </form>
      </Form>
    </Page>
  );
}

DashboardLayoutWrapper(DemoPage);
