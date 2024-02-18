import { PlusIcon } from "../icons";
import { AddCategoryForm } from "../settings/parties/add-category-form";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";

export const AddCategoryDialog = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button intent="neutralAccent" size="2" iconStart={PlusIcon}>
          Add Category
        </Button>
      </DialogTrigger>
      <DialogContent className="p-0 max-w-md">
        <DialogHeader className="border-b-2 border-b-soft py-3.5 px-6">
          <DialogTitle>Add New Category</DialogTitle>
        </DialogHeader>
        <AddCategoryForm />
      </DialogContent>
    </Dialog>
  );
};
