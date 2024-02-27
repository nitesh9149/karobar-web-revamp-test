"use client";
import { EditIcon, TrashIcon } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogContentBasic,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function UnitActions() {
  return (
    <div className="flex justify-end">
      <Tooltip>
        <TooltipTrigger asChild>
          <IconButton intent="ghost" label="Units Edit Button">
            <EditIcon />
          </IconButton>
        </TooltipTrigger>
        <TooltipContent title="Edit Unit" />
      </Tooltip>
      <DeleteUnitModal />
    </div>
  );
}
function DeleteUnitModal() {
  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              intent="ghost"
              className="text-icon-error hover:text-icon-error hover:bg-surface-error-hover"
              label="Units Edit Button"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Delete Unit" />
      </Tooltip>
      <AlertDialogContentBasic
        title="Delete Measuring Unit?"
        description="Are you sure you want to delete this unit? This action cannot be undone."
        className="max-w-[432px]"
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              No, Keep
            </Button>
          </AlertDialogCancel>
          <Button size="2" intent="secondary">
            Yes, Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}
export { UnitActions };
