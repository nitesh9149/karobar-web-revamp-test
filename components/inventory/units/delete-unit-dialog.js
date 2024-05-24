"use client";
import { TrashIcon } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { useDeleteInventoryUnit } from "@/query-mutations/inventory-units";
import { useState } from "react";

function DeleteUnitDialog({ idx }) {
  const { toast } = useToast();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [canDelete, setCanDelete] = useState(false);

  const deleteUnitMutation = useDeleteInventoryUnit(idx, {
    onSuccess: (response) => {
      if (
        response?.detail ===
        "Are you sure want to delete item category? This action cannot be undone."
      ) {
        return setCanDelete(true);
      }
      toast({
        title: "unit Deleted Successfully",
      });
      setShowDeleteDialog(false);
    },
    onError: ({ response }) => {
      const message =
        response?.non_field_errors?.[0] ?? response?.field_errors?.[0];

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || "Something went wrong",
        });
      }
    },
  });

  return (
    <AlertDialog
      open={showDeleteDialog && !deleteUnitMutation.isPending}
      onOpenChange={setShowDeleteDialog}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              intent="ghost"
              className="text-icon-error hover:text-icon-error hover:bg-surface-error-hover"
              label="Units Edit Button"
              onClick={() => deleteUnitMutation.mutate({ has_items: true })}
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Delete Unit" />
      </Tooltip>
      {canDelete ? (
        <AlertDialogContentBasic
          title="Delete Measuring Unit?"
          description="Are you sure you want to delete this unit? This action cannot be undone."
          className="max-w-[420px]"
        >
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button size="2" intent="outline">
                No, Keep
              </Button>
            </AlertDialogCancel>
            <ButtonWithLoader
              disabledAndLoading={deleteUnitMutation.isPending}
              size="2"
              intent="secondary"
              onClick={() => deleteUnitMutation.mutate({ has_items: false })}
            >
              Yes, Delete
            </ButtonWithLoader>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      ) : (
        <AlertDialogContentBasic
          title="Cannot Delete Measuring Unit"
          description="This Unit cannot be deleted as it still contains items. Please remove all items from this unit before attempting to delete it."
          className="max-w-[420px]"
        >
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button size="2" intent="outline">
                Okay, Got it
              </Button>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      )}
    </AlertDialog>
  );
}

export { DeleteUnitDialog };
