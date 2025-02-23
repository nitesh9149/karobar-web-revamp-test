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
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useCreateOrEditReminder } from "../queries-mutations";
import { getLocaleTime, getUTCDateTime } from "../utils";
import { useTranslation } from "next-i18next";

function AddEditReminderForm({
  editMode = false,
  reminderIdx,
  reminderDetail,
  onSaveReminder,
  className,
}) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const schema = useReminderSchema();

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
      // frequency: reminderDetail?.frequency || "once",
    },
  });

  const createOrEditReminderMutation = useCreateOrEditReminder({
    editMode,
    onSuccess: () => {
      form.reset();
      onSaveReminder();
      toast({
        title: t(
          editMode
            ? "reminderUpdatedSuccessfully"
            : "reminderAddedSuccessfully",
        ),
      });
    },

    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title:
          error?.response?.data?.detail?.number[0] ||
          error?.response?.data?.detail ||
          t("somethingWentWrong"),
      });
    },
  });

  function onSubmit({ title, date, time, type, frequency }) {
    const { utcDate, utcTime } = getUTCDateTime(date, time);
    let payload = {
      title: title,
      datetime: utcDate + " " + utcTime,
      type: type,
      // frequency: frequency,
    };

    if (editMode) {
      payload.idx = reminderIdx;
    }

    createOrEditReminderMutation.mutate(payload);
  }
  return (
    <Form {...form}>
      <form className={className} onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-y-6">
          <FormField
            name="title"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("reminderTitle")}</FormLabel>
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
            <Label>{t("selectDateAndTime")}</Label>
            <div className="w-full grid lg:grid-cols-2 gap-x-4 gap-y-2">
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
                      type="time"
                      className="block"
                      intent="transparent"
                      placeholder={t("selectTime")}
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
                  <FormLabel>{t("reminderType")}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger size="2" intent="transparent">
                        <SelectValue placeholder={t("selectReminderType")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent sameAsTriggerWidth>
                      {reminderTypes.map(({ label, value }) => (
                        <SelectItemWithItemText key={value} value={value}>
                          {t(label)}
                        </SelectItemWithItemText>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* <FormField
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
            /> */}
          </div>
        </div>

        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <ButtonWithLoader
            type="submit"
            intent="primary"
            disabledAndLoading={createOrEditReminderMutation.isPending}
          >
            {t(editMode ? "update" : "save")}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

function useReminderSchema() {
  const { t } = useTranslation();
  return z.object({
    title: z.string().min(1, { message: t("pleaseEnterReminderTitle") }),
    date: z.coerce.date(),
    time: z.string().min(1, { message: t("timeIsRequired") }),
    type: z.string().min(1, { message: t("reminderTypeIsRequired") }),
    // frequency: z.string().min(1, { message: "Period is required" }),
  });
}

const reminderTypes = [
  { label: "paymentReminder", value: "payment" },
  { label: "eventReminder", value: "event" },
  { label: "taskReminder", value: "task" },
];

const reminderPeriods = [
  { label: "One Time", value: "once" },
  // { label: "Daily", value: "daily" },
  // { label: "Weekly", value: "weekly" },
];

export { AddEditReminderForm };
