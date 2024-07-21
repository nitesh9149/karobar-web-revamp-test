import { EditIcon, PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddEditCategoryForm } from "./add-edit-category-form";
import { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";

export const AddCategoryDialog = ({ isEditMode = false, category }) => {
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  return (
    <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
      {isEditMode ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <IconButton intent="ghost" label="Category Edit Button">
                <EditIcon />
              </IconButton>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent title="Edit Category" />
        </Tooltip>
      ) : (
        <DialogTrigger asChild>
          <Button intent="primary" size="2" iconStart={PlusIcon}>
            Add Category
          </Button>
        </DialogTrigger>
      )}

      <DialogContentBordered
        className="max-w-[530px]"
        title={isEditMode ? `Edit Category` : `Add New Category`}
      >
        <AddEditCategoryForm
          isEditMode={isEditMode}
          category={category}
          afterSuccess={() => {
            setShowCategoryDialog(false);
          }}
        />
      </DialogContentBordered>
    </Dialog>
  );
};
