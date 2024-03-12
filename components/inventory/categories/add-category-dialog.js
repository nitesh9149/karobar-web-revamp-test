import { AddCategoryForm } from "@/components/add-category-form";
import { PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";

export const AddCategoryDialog = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button intent="primary" size="2" iconStart={PlusIcon}>
          Add Category
        </Button>
      </DialogTrigger>
      <DialogContentBordered className="max-w-md" title="Add New Category">
        <AddCategoryForm />
      </DialogContentBordered>
    </Dialog>
  );
};
