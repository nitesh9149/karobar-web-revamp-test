import { EditIcon, PlusIcon } from "../icons";
import { AddCategoryForm } from "../settings/parties/add-category-form";
import { Button } from "../ui/button";
import { Dialog, DialogContentBordered, DialogTrigger } from "../ui/dialog";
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
      <DialogContentBordered
        className="max-w-md"
        title={`${mode === "Add" ? "Add New" : "Edit"} Category`}
      >
        <AddCategoryForm category={{ name: "House" }} />
      </DialogContentBordered>
    </Dialog>
  );
};
