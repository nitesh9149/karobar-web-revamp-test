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
import { useTranslation } from "@/lib/next-i18next";

function AddEditReminderDialog({
  editMode = false,
  reminderIdx,
  reminderDetail,
}) {
  const { t } = useTranslation();
  const translatedReminder = t("reminder");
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
              {t("addNewFill", { text: translatedReminder })}
            </Button>
          )}
        </DialogTrigger>
        <TooltipContent title={t("editFill", { text: translatedReminder })} />
      </Tooltip>

      <DialogContentBordered
        className="max-w-[600px]"
        title={t(editMode ? "editFill" : "addNewFill", {
          text: translatedReminder,
        })}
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
