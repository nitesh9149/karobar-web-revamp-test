import React, { useState } from "react";
import { PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { CustomFieldDialogContent, CustomFieldForm } from "./custom-field-form";

export const CustomFieldsOpenDialog = () => {
  const [isCustomFieldDialogOpen, setCustomFieldDialogOpen] = useState(false);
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
          <CustomFieldForm
            afterSuccess={() => setCustomFieldDialogOpen(false)}
          />
        </CustomFieldDialogContent>
      </Dialog>
    </>
  );
};
