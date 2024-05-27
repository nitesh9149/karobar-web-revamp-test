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
    canDelete,
    onSuccess: (response) => {
      if (!canDelete && response?.status === 200) {
        return setCanDelete(true);
      }
      if (canDelete && response?.status === 200) {
        toast({
          title: "Unit Deleted Successfully",
        });
        setShowDeleteDialog(false);
      }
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
    <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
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
      {deleteUnitMutation.isPending ? (
        <AlertDialogContentBasic className="max-w-[420px]">
          <span className="animate-spin absolute">
            <svg
              aria-hidden
              focusable={false}
              xmlns="http://www.w3.org/2000/svg"
              width="19"
              height="19"
              fill="none"
              viewBox="0 0 19 19"
            >
              <path
                fill="#65636D"
                fillRule="evenodd"
                d="M8.698.96a1.25 1.25 0 01-.83 1.561 6.75 6.75 0 108.457 8.335 1.25 1.25 0 012.4.696 9.249 9.249 0 01-17.783-.056A9.25 9.25 0 017.137.13a1.25 1.25 0 011.561.83z"
                clipRule="evenodd"
              ></path>
            </svg>
          </span>{" "}
        </AlertDialogContentBasic>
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
