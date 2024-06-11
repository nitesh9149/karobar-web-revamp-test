import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import React, { useState } from "react";
import { UnitForm, UnitFormContent } from "./unit-form";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
import { EditIcon, PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

const AddEditUnitDailog = ({ isEditMode = false, unitDetails }) => {
  const [showUnitDialog, setShowUnitDailog] = useState(false);

  return (
    <Dialog open={showUnitDialog} onOpenChange={setShowUnitDailog}>
      {isEditMode ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <IconButton intent="ghost" label="Units Edit Button">
                <EditIcon />
              </IconButton>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent title="Edit Unit" />
        </Tooltip>
      ) : (
        <DialogTrigger asChild>
          <Button size="2" iconStart={PlusIcon}>
            Add New Unit
          </Button>
        </DialogTrigger>
      )}
      <UnitFormContent title={`${isEditMode ? "Edit " : "Add New "}Unit`}>
        <UnitForm
          isEditMode={isEditMode}
          unitDetails={unitDetails}
          onClose={() => setShowUnitDailog(false)}
        />
      </UnitFormContent>
    </Dialog>
  );
};
export { AddEditUnitDailog };
