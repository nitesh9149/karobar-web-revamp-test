import { DialogClose, DialogFooterBordered } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  DatePicker,
  Input,
  InputwithIcons,
  SelectInput,
} from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import { ScheduleIcon } from "@/components/icons";
import { Label } from "@/components/ui/label";
function AddNewReminderForm() {
  const form = useForm({
    // resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      date: "",
      time: "",
      reminderType: "",
      reminderPeriod: "",
    },
  });
  const [value, onChange] = useState("10:00");
  function onSubmit(values) {
    console.log("values", values);
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-y-6">
          <FormField
            name="title"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Reminder Title</FormLabel>
                <FormControl>
                  <Input
                    placeholder="eg. Collect payment from ram"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex flex-col gap-1">
            <Label>Select Date & Time</Label>
            <div className="w-full grid lg:grid-cols-2 gap-x-4">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="bg-sidebar-neutral-5">
                    <DatePicker date={field.value} setDate={field.onChange} />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem className="bg-sidebar-neutral-5">
                    <InputwithIcons
                      endIcon={<ScheduleIcon />}
                      placeholder="eg. 12:45 PM"
                      {...field}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <div className="w-full grid lg:grid-cols-2 gap-x-4">
            <FormField
              control={form.control}
              name="reminderType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reminder Type</FormLabel>
                  <SelectInput
                    placeholder="Select Reminder Type"
                    options={reminderTypes}
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="reminderPeriod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reminder Period</FormLabel>
                  <SelectInput
                    placeholder="Select Reminder Period"
                    options={reminderPeriods}
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button type="submit" intent="primary">
            Save
          </Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}
// const schema = z.object({
//   title: z.string().min(1, {
//     message: "Please enter reminder title",
//   }),
// });
const reminderTypes = [
  { label: "Payment Reminder", value: "payment" },
  { label: "Event Reminder", value: "event" },
  { label: "Task Reminder", value: "task" },
];
const reminderPeriods = [
  { label: "One Time", value: "onetime" },
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
];
export { AddNewReminderForm };
