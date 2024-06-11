"use client";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { EditIcon, PlusIcon } from "@/components/icons";
import { AddEditReminderForm } from "./add-edit-reminder-form";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
function AddEditReminderDialog({ mode = "Add", reminderIdx, reminderDetail }) {
  const [addEditReminderModalOpen, setAddEditReminderModalOpen] =
    useState(false);

  return (
    <Dialog
      open={addEditReminderModalOpen}
      onOpenChange={setAddEditReminderModalOpen}
    >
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
          <AddEditReminderForm
            mode={mode}
            reminderDetail={reminderDetail}
            reminderIdx={reminderIdx}
            onSaveReminder={() => {
              setAddEditReminderModalOpen(false);
            }}
          />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}

export { AddEditReminderDialog };
