import { TrashIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/icon-button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AddEditReminderDialog } from "./add-edit-reminder-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useDeleteReminder } from "../queries-mutations";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { format } from "date-fns";
import { useTranslation } from "next-i18next";
import { isCurrentBusinessArchived } from "@/utils";

function RemindersTable({
  remindersList,
  isLoading,
  isFetching,
  fetchNextPage,
  isFetchingNextPage,
  remindersCount,
}) {
  const { t } = useTranslation();
  const dateFormatter = useDateFormatter();
  const { timeFormat } = useUserStore(
    useShallow((state) => ({
      timeFormat: state.preferences.timeFormat,
    })),
  );

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: remindersList?.length,
      totalDbRowCount: remindersCount,
    });

  return (
    <Table
      ref={tableContainerRef}
      onTableContainerScroll={fetchMoreOnBottomReached}
    >
      <TableHeader>
        <TableRow>
          <TableHead>{t("type")}</TableHead>
          <TableHead>{t("title")}</TableHead>
          <TableHead>{t("date")}</TableHead>
          {/* <TableHead>Reminder Period</TableHead> */}
          {!isCurrentBusinessArchived() && <TableHead>{t("action")}</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {!isLoading ? (
          remindersList?.map(
            ({
              idx,
              type,
              type_title,
              title,
              datetime,
              frequency,
              frequency_title,
            }) => (
              <TableRow key={idx}>
                <TableCell>
                  <div className="flex items-center gap-x-3">
                    <span className="material-symbols-outlined !flex items-center justify-center text-icon-active bg-surface w-[40px] h-[40px] rounded-[58px] text-center !text-[20px]">
                      {type === "payment"
                        ? "payments"
                        : type === "event"
                          ? "event_available"
                          : "task_alt"}
                    </span>
                    {type_title}
                  </div>
                </TableCell>
                <TableCell className="max-w-[15rem]">{title}</TableCell>
                <TableCell>
                  <ul className="flex items-center gap-1">
                    <li>{dateFormatter(new Date(datetime))}</li>
                    <li>
                      <span className="block w-1 h-1 rounded-full bg-surface-active"></span>
                    </li>
                    <li>{format(new Date(datetime), timeFormat)}</li>
                  </ul>
                </TableCell>
                {/* <TableCell>
                  <Badge
                    intent={
                      frequency === "once"
                        ? "primarySoft"
                        : frequency === "daily"
                        ? "cyanSoft"
                        : "infoSoft"
                    }
                  >
                    {frequency_title}
                  </Badge>
                </TableCell> */}
                {!isCurrentBusinessArchived() && (
                  <TableCell>
                    <div className="gap-x-2 flex items-center">
                      <AddEditReminderDialog
                        editMode
                        reminderIdx={idx}
                        reminderDetail={{
                          title: title,
                          type: type,
                          datetime: datetime,
                          frequency: frequency,
                        }}
                      />
                      <DeleteReminderModal idx={idx} />
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ),
          )
        ) : (
          <TableSkeleton col={4} row={15} />
        )}
        {isFetchingNextPage && <TableSkeleton row={5} col={4} />}
      </TableBody>
    </Table>
  );
}
function DeleteReminderModal({ idx }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const { isPending, mutate } = useDeleteReminder({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: t("deletedSuccessfully", { text: t("reminder") }),
      });
    },
  });
  function removeReminder() {
    mutate(idx);
  }
  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton label="Delete Reminder" intent="ghost">
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title={t("deleteFill", { text: t("reminder") })} />
      </Tooltip>
      <AlertDialogContentBasic
        className="max-w-[432px]"
        title={`${t("deleteFill", { text: t("reminder") })}...`}
        description="deleteReminderConfirm"
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              {t("noKeep")}
            </Button>
          </AlertDialogCancel>
          <AlertDialogCancel asChild>
            <ButtonWithLoader
              size="2"
              intent="secondary"
              onClick={removeReminder}
              disabledAndLoading={isPending}
            >
              {t("yesDelete")}
            </ButtonWithLoader>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}
export { RemindersTable };
