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
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AddNewReminderDialog } from "./add-new-reminder-dialog";
import { Button } from "@/components/ui/button";
const data = [
  {
    icon: "payments",
    type: "Payment Reminder",
    title: "Pay to Shyam 3,500",
    date: "2023 Sep 25",
    period: "One Time",
    period_value: "onetime",
  },
  {
    icon: "event_available",
    type: "Event Reminder",
    title: "Milk, Eggs, Bread.",
    date: "2023 Sep 25",
    period: "Daily",
    period_value: "daily",
  },
  {
    icon: "task_alt",
    type: "Task Reminder",
    title: "Add New Staff",
    date: "2023 Sep 25",
    period: "Weekly",
    period_value: "weekly",
  },
];
function RemindersTable() {
  return (
    <Table className="mt-4">
      <TableHeader>
        <TableRow>
          <TableHead>Type</TableHead>
          <TableHead>Title</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Reminder Period</TableHead>
          <TableHead>Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...Array(10).keys()].map((id) => {
          const { icon, type, title, date, period, period_value } =
            data[Math.floor(Math.random() * data.length)];

          return (
            <TableRow key={id}>
              <TableCell>
                <div className="flex items-center gap-x-3">
                  <span className="material-symbols-outlined text-icon-active bg-surface w-[40px] h-[40px] rounded-[58px] text-center flex items-center justify-center text-[20px]">
                    {icon}
                  </span>
                  {type}
                </div>
              </TableCell>
              <TableCell>{title}</TableCell>
              <TableCell>{date}</TableCell>
              <TableCell>
                <Badge
                  intent={
                    period_value === "onetime"
                      ? "primarySoft"
                      : period_value === "daily"
                      ? "cyanSoft"
                      : "infoSoft"
                  }
                >
                  {period}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="gap-x-2 flex items-center">
                  <AddNewReminderDialog mode="edit" />
                  <DeleteReminderModal />
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
function DeleteReminderModal() {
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
          <Button size="2" intent="secondary">
            Yes, Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}
export { RemindersTable };
