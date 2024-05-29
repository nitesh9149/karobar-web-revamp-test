"use client";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { EditIcon, PlusIcon } from "@/components/icons";
import { AddNewReminderForm } from "./add-new-reminder-form";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
function AddNewReminderDialog({ mode = "Add", reminderIdx, reminderDetail }) {
  const [addReminderModalOpen, setAddReminderModalOpen] = useState(false);

  return (
    <Dialog open={addReminderModalOpen} onOpenChange={setAddReminderModalOpen}>
      <Tooltip>
        <DialogTrigger asChild>
          {mode === "Add" ? (
            <Button size="2" className="w-full sm:w-fit" iconStart={PlusIcon}>
              Add New Reminder
            </Button>
          ) : (
            <TooltipTrigger asChild>
              <IconButton label="Edit Reminder" intent="ghost">
                <EditIcon />
              </IconButton>
            </TooltipTrigger>
          )}
        </DialogTrigger>
        <TooltipContent title="Edit Reminder" />
      </Tooltip>

      <DialogContentBordered
        className="max-w-[600px]"
        title={mode === "Add" ? "Add New Reminder" : "Edit Reminder"}
      >
        <div>
          <AddNewReminderForm
            mode={mode}
            reminderDetail={reminderDetail}
            reminderIdx={reminderIdx}
            onSaveReminder={() => {
              setAddReminderModalOpen(false);
            }}
          />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}

export { AddNewReminderDialog };
