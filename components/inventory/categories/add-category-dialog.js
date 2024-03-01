import { PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddCategoryForm } from "./add-category-form";

export const AddCategoryDialog = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button intent="primary" size="2" iconStart={PlusIcon}>
          Add Category
        </Button>
      </DialogTrigger>
      <DialogContent className="p-0 max-w-md">
        <DialogHeader className="border-b-2 border-b-soft py-3.5 px-6">
          <DialogTitle>Add New Category</DialogTitle>
        </DialogHeader>
        <AddCategoryForm mode="add" />
      </DialogContent>
    </Dialog>
  );
};
