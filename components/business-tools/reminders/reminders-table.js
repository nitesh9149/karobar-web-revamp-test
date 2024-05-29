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
import { AddNewReminderDialog } from "./add-new-reminder-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { formatDate } from "@/utils";
import { useToast } from "@/hooks/use-toast";
import { useDeleteReminder } from "@/query-mutations/business-tools";
import { useEffect, useRef } from "react";
import { useInView } from "react-intersection-observer";

function RemindersTable({
  remindersList,
  isLoading,
  hasNextPage,
  fetchNextPage,
}) {
  const containerRef = useRef();
  const { ref, inView } = useInView({
    rootMargin: "0px 0px 100px 0px",
    root: containerRef.current,
  });
  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);
  return (
    <Table ref={containerRef} className="mt-4 max-h-[36rem]">
      <TableHeader className="sticky top-0 z-10">
        <TableRow>
          <TableHead>Type</TableHead>
          <TableHead>Title</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Reminder Period</TableHead>
          <TableHead>Action</TableHead>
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
              modified_on,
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
                <TableCell>{title}</TableCell>
                <TableCell>{formatDate(modified_on)}</TableCell>
                <TableCell>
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
                </TableCell>
                <TableCell>
                  <div className="gap-x-2 flex items-center">
                    <AddNewReminderDialog
                      reminderDetail={{
                        title: title,
                        type: type,
                        datetime: modified_on,
                        frequency: frequency,
                      }}
                      reminderIdx={idx}
                      mode="Edit"
                    />
                    <DeleteReminderModal idx={idx} />
                  </div>
                </TableCell>
              </TableRow>
            )
          )
        ) : (
          <TableSkeleton col={5} row={20} />
        )}
        <TableRow ref={ref} />
      </TableBody>
    </Table>
  );
}
function DeleteReminderModal({ idx }) {
  const { toast } = useToast();
  const { isPending, mutate } = useDeleteReminder({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: "Reminder Deleted Successfullly!",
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
        <TooltipContent title="Delete Reminder" />
      </Tooltip>
      <AlertDialogContentBasic
        title="Delete Reminder?"
        description="Are you sure you want to delete this reminder? This action cannot be undone."
        className="max-w-[432px]"
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              No, Keep
            </Button>
          </AlertDialogCancel>
          <AlertDialogCancel asChild>
            <ButtonWithLoader
              onClick={removeReminder}
              disabledAndLoading={isPending}
              size="2"
              intent="secondary"
            >
              Yes, Delete
            </ButtonWithLoader>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}
export { RemindersTable };
