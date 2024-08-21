import React, { Fragment, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DuplicateIcon,
  EditIcon,
  SettingsIcon,
  ShareIcon,
  TrashIcon,
  VerticalDotsIcon,
} from "@/components/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/router";
import { useDeleteSales } from "@/query-mutations/sales";

const InvoicePdfActions = ({
  type = "sale",
  invoiceDetails,
  isPdfActions = true,
  disabled = false,
}) => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const {
    dropdownOpen,
    dialogOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();
  const router = useRouter();
  return (
    <div>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <IconButton
                disabled={disabled}
                label="payment actions"
                intent={isPdfActions ? "neutralOutline" : "ghost"}
              >
                <VerticalDotsIcon />
              </IconButton>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent title="More Actions" />
        </Tooltip>
        <DropdownMenuContent align="end" hidden={dialogOpen}>
          {isPdfActions && (
            <>
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <ShareIcon />
                </DropdownMenuIcon>
                Share
              </DropdownMenuItem>
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <DuplicateIcon />
                </DropdownMenuIcon>
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() =>
                  router.push("/settings/feature-settings/invoice-print")
                }
              >
                <DropdownMenuIcon>
                  <SettingsIcon />
                </DropdownMenuIcon>
                Invoice Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onSelect={() =>
                  router.push(`/sales-invoices/${invoiceDetails?.idx}`)
                }
              >
                <DropdownMenuIcon>
                  <EditIcon />
                </DropdownMenuIcon>
                Edit Invoice
              </DropdownMenuItem>
              <AlertDialog
                open={showDeleteDialog}
                onOpenChange={() => {
                  setShowDeleteDialog(!showDeleteDialog);
                  handleDialogItemOpenChange(!showDeleteDialog);
                }}
              >
                <DeleteInvoiceAlertDialog
                  type={type}
                  isPdfActions={isPdfActions}
                  idx={invoiceDetails?.idx}
                  afterSuccess={() => {
                    setShowDeleteDialog(false);
                  }}
                >
                  <DropdownMenuItem
                    intent="error"
                    onSelect={(e) => {
                      e.preventDefault();
                    }}
                  >
                    <DropdownMenuIcon>
                      <TrashIcon />
                    </DropdownMenuIcon>
                    Delete Invoice
                  </DropdownMenuItem>
                </DeleteInvoiceAlertDialog>
              </AlertDialog>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export function DeleteInvoiceAlertDialog({
  afterSuccess,
  isPdfActions,
  idx,
  children,
}) {
  const { toast } = useToast();
  const router = useRouter();
  const deleteInvoiceMutation = useDeleteSales({
    onSuccess: (response) => {
      isPdfActions && router.push("/sales-invoices");

      const message = response?.detail;
      toast({
        title: message || `Invoice deleted successfully.`,
      });
      afterSuccess();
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
    <Fragment>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContentBasic
        className="max-w-md"
        title="Delete Transaction?"
        description="Are you sure you want to delete this transaction? The transaction
          cannot be recovered once it has been deleted."
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            disabledAndLoading={deleteInvoiceMutation.isPending}
            intent="outline"
            size="2"
            onClick={() => deleteInvoiceMutation.mutate(idx)}
          >
            Yes, Delete
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button intent="danger" size="2">
              Cancel
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </Fragment>
  );
}

export { InvoicePdfActions };
