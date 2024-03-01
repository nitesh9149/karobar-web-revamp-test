"use client";
import { PlusIcon } from "@/components/icons";
import {
  CustomFIeldDialogContent,
  CustomFieldForm,
} from "@/components/parties/custom-field-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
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
        <CustomFIeldDialogContent title="Add Custom Field">
          <CustomFieldForm
            closeCustomFieldModal={closeCustomFieldDialog}
            checkDuplicateField={checkDuplicateField}
            addAdditionalFields={addAdditionalFields}
          />
        </CustomFIeldDialogContent>
      </Dialog>
    </>
  );
};
