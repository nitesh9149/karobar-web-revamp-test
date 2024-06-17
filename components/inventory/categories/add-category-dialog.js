import { PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddEditCategoryForm } from "./add-edit-category-form";
import { useState } from "react";

export const AddCategoryDialog = () => {
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  return (
    <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
      <DialogTrigger asChild>
        <Button intent="primary" size="2" iconStart={PlusIcon}>
          Add Category
        </Button>
      </DialogTrigger>
      <DialogContentBordered className="max-w-[530px]" title="Add New Category">
        <AddEditCategoryForm
          mode="add"
          afterSuccess={() => {
            setShowCategoryDialog(false);
          }}
        />
      </DialogContentBordered>
    </Dialog>
  );
};
