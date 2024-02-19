import { EditIcon, PlusIcon } from "../icons";
import { AddCategoryForm } from "../settings/parties/add-category-form";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { IconButton } from "../ui/icon-button";

export const AddCategoryDialog = ({ mode = "Add" }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {mode === "Add" ? (
          <Button intent="neutralAccent" size="2" iconStart={PlusIcon}>
            {mode} Category
          </Button>
        ) : (
          <IconButton
            label="Edit Expense Category"
            intent="neutralOutline"
            size="2"
          >
            <EditIcon />
          </IconButton>
        )}
      </DialogTrigger>
      <DialogContent className="p-0 max-w-md">
        <DialogHeader className="border-b-2 border-b-soft py-3.5 px-6">
          <DialogTitle>
            {mode === "Add" ? "Add New" : "Edit"} Category
          </DialogTitle>
        </DialogHeader>
        <AddCategoryForm category={{ name: "House" }} />
      </DialogContent>
    </Dialog>
  );
};
