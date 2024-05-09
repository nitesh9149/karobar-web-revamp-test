import React, { useState } from "react";
import { PlusIcon } from "@/components/icons";
import {
  CustomFieldDialogContent,
  CustomFieldForm,
} from "@/components/parties/custom-field-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";

export const CustomFieldsOpenDialog = () => {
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
          <Button className="md:w-auto w-full" iconStart={PlusIcon} size="2">
            Add Custom Field
          </Button>
        </DialogTrigger>
        <CustomFieldDialogContent title="Add Custom Field">
          <CustomFieldForm closeCustomFieldModal={closeCustomFieldDialog} />
        </CustomFieldDialogContent>
      </Dialog>
    </>
  );
};
