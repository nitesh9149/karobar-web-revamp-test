"use client";
import { PlusIcon } from "@/components/icons";
import { CustomFieldForm } from "@/components/parties/custom-field-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import React, { useState } from "react";

export const CustomFieldsOpenDialog = ({
  checkDuplicateField,
  addAdditionalFields,
}) => {
  const [isCustomFieldDialogOpen, setCustomFieldDialogOpen] = useState(false);
  const closeCustomFieldDialog = () => {
    setCustomFieldDialogOpen(false);
  };
  return (
    <>
      <Dialog
        open={isCustomFieldDialogOpen}
        onOpenChange={setCustomFieldDialogOpen}
      >
        <DialogTrigger asChild>
          <Button iconStart={PlusIcon} size="2">
            Add Custom Field
          </Button>
        </DialogTrigger>
        <DialogContent className="p-0 w-4/5 lg:w-full lg:max-w-lg overflow-y-auto">
          <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
            <DialogTitle>Add Custom Field</DialogTitle>
          </DialogHeader>
          <CustomFieldForm
            closeCustomFieldModal={closeCustomFieldDialog}
            checkDuplicateField={checkDuplicateField}
            addAdditionalFields={addAdditionalFields}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};
