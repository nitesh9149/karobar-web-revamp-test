"use client";
import { TrashIcon } from "@/components/icons";
import { RedirectLoader } from "@/components/redirect-loader";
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
  const [hasPermission, setHasPermission] = useState(true);

  const deleteUnitMutation = useDeleteInventoryUnit(idx, {
    canDelete,
    onSuccess: (response) => {
      if (!canDelete && response?.status === 200) {
        return setCanDelete(true);
      }
      if (canDelete && response?.status === 200) {
        toast({
          title: "Unit Deleted Successfully",
        });
        return setShowDeleteDialog(false);
      }
    },

    onError: ({ response }) => {
      const message =
        response?.non_field_errors?.[0] ??
        response?.field_errors?.[0] ??
        response?.data?.detail;

      if (canDelete) {
        return toast({
          intent: "destructiveOutline",
          title: message || "Something went wrong",
        });
      }

      if (response?.status === 403) {
        setHasPermission(false);
      }

      if (!canDelete && response?.status != 400) {
        toast({
          title: response?.data?.detail || "Something went wrong",
          intent: "destructiveOutline",
        });
      }
    },
  });

  return (
    <AlertDialog
      open={showDeleteDialog}
      onOpenChange={(open) => {
        if (open === false) {
          setCanDelete(false);
        }
        setShowDeleteDialog(open);
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              intent="ghost"
              className="text-icon-error hover:text-icon-error hover:bg-surface-error-hover"
              label="Units delete Button"
              onClick={() => deleteUnitMutation.mutate({ has_items: true })}
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Delete Unit" />
      </Tooltip>

      {!canDelete && deleteUnitMutation.isPending ? (
        <RedirectLoader className="max-w-[420px]">
          Checking Items. Please wait...
        </RedirectLoader>
      ) : canDelete ? (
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
              disabledAndLoading={canDelete && deleteUnitMutation.isPending}
              size="2"
              intent="secondary"
              onClick={() => deleteUnitMutation.mutate({ has_items: false })}
            >
              Yes, Delete
            </ButtonWithLoader>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      ) : (
        <>
          {hasPermission && (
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
        </>
      )}
    </AlertDialog>
  );
}

export { DeleteUnitDialog };
