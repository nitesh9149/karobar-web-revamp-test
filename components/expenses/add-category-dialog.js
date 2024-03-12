import { EditIcon, PlusIcon } from "../icons";
import { AddCategoryForm } from "../add-category-form";
import { Button } from "../ui/button";
import { Dialog, DialogContentBordered, DialogTrigger } from "../ui/dialog";
import { IconButton } from "../ui/icon-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

export const AddCategoryDialog = ({ mode = "Add" }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {mode === "Add" ? (
          <Button intent="neutralAccent" size="2" iconStart={PlusIcon}>
            {mode} Category
          </Button>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton intent="neutralOutline" size="2">
                <EditIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title="Edit Category" />
          </Tooltip>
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
