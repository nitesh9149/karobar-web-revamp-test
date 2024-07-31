import { DialogClose, DialogFooterBordered } from "@/components/ui/dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { DatePicker, Input } from "@/components/ui/input";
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
import { Label } from "@/components/ui/label";
import { getLocaleTime, getUTCDateTime } from "@/utils";
import { useCreateOrEditReminder } from "@/query-mutations/business-tools";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

function AddEditReminderForm({
  mode,
  reminderIdx,
  reminderDetail,
  onSaveReminder,
}) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: reminderDetail?.title || "",
      date: reminderDetail?.datetime
        ? new Date(reminderDetail?.datetime)
        : new Date(),
      time: reminderDetail?.datetime
        ? getLocaleTime(reminderDetail?.datetime)
        : getLocaleTime(new Date()),
      type: reminderDetail?.type || "task",
      frequency: reminderDetail?.frequency || "once",
    },
  });

  const { toast } = useToast();
  const createOrEditReminderMutation = useCreateOrEditReminder({
    mode,
    onSuccess: (data) => {
      form.reset();
      onSaveReminder();
      toast({
        intent: "successOutline",
        title:
          mode == "Add"
            ? "Reminder Added successfully"
            : "Reminder Updated successfully",
      });
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title:
          error?.response?.data?.detail?.number[0] ||
          error?.response?.data?.detail ||
          "Something Went Wrong",
      });
    },
  });

  function onSubmit({ title, date, time, type, frequency }) {
    const { utcDate, utcTime } = getUTCDateTime(date, time);
    let payload = {
      title: title,
      datetime: utcDate + " " + utcTime,
      type: type,
      frequency: frequency,
    };
    if (mode === "Edit") {
      payload.idx = reminderIdx;
    }
    createOrEditReminderMutation.mutate(payload);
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
                    intent="transparent"
                    placeholder="eg. Collect payment from ram"
                    maxLength="300"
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
                  <FormItem>
                    <DatePicker
                      date={field.value}
                      format="MMMM dd, yyyy"
                      setDate={field.onChange}
                      prevDateDisabled
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem>
                    <Input
                      placeholder="Select Time"
                      type="time"
                      intent="transparent"
                      className="block"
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
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reminder Type</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger
                        className="text-14"
                        intent="transparent"
                        size="2"
                      >
                        <SelectValue placeholder="Select Reminder Type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent sameAsTriggerWidth>
                      {reminderTypes?.map(({ label, value }) => (
                        <SelectItemWithItemText key={value} value={value}>
                          {label}
                        </SelectItemWithItemText>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reminder Period</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger
                        className="text-14"
                        intent="transparent"
                        size="2"
                      >
                        <SelectValue placeholder="Select Reminder Period" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent sameAsTriggerWidth>
                      {reminderPeriods?.map(({ label, value }) => (
                        <SelectItemWithItemText key={value} value={value}>
                          {label}
                        </SelectItemWithItemText>
                      ))}
                    </SelectContent>
                  </Select>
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
          <ButtonWithLoader
            disabledAndLoading={createOrEditReminderMutation.isPending}
            type="submit"
            intent="primary"
          >
            {mode === "Edit" ? "Update" : "Save"}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}
const schema = z.object({
  title: z.string().min(1, {
    message: "Please enter reminder title",
  }),
  date: z.coerce.date(),
  time: z.string().min(1, { message: "Time is required" }),
  type: z.string().min(1, { message: "Reminder type is required" }),
  frequency: z.string().min(1, { message: "Period is required" }),
});

const reminderTypes = [
  { label: "Payment Reminder", value: "payment" },
  { label: "Event Reminder", value: "event" },
  { label: "Task Reminder", value: "task" },
];

const reminderPeriods = [
  { label: "One Time", value: "once" },
  // { label: "Daily", value: "daily" },
  // { label: "Weekly", value: "weekly" },
];
export { AddEditReminderForm };
