import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { EditIcon, PlusIcon } from "@/components/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
import { AddEditReminderForm } from "./add-edit-reminder-form";

function AddEditReminderDialog({
  editMode = false,
  reminderIdx,
  reminderDetail,
}) {
  const [addEditReminderModalOpen, setAddEditReminderModalOpen] =
    useState(false);

  return (
    <Dialog
      open={addEditReminderModalOpen}
      onOpenChange={setAddEditReminderModalOpen}
    >
      <Tooltip>
        <DialogTrigger asChild>
          {editMode ? (
            <TooltipTrigger asChild>
              <IconButton label="Edit Reminder" intent="ghost">
                <EditIcon />
              </IconButton>
            </TooltipTrigger>
          ) : (
            <Button size="2" className="w-full sm:w-fit" iconStart={PlusIcon}>
              Add New Reminder
            </Button>
          )}
        </DialogTrigger>
        <TooltipContent title="Edit Reminder" />
      </Tooltip>

      <DialogContentBordered
        className="max-w-[600px]"
        title={editMode ? "Edit Reminder" : "Add New Reminder"}
      >
        <AddEditReminderForm
          editMode={editMode}
          reminderDetail={reminderDetail}
          reminderIdx={reminderIdx}
          onSaveReminder={() => {
            setAddEditReminderModalOpen(false);
          }}
        />
      </DialogContentBordered>
    </Dialog>
  );
}

export { AddEditReminderDialog };
