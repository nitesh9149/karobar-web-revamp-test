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
import {
  useDeletePurchase,
  useDeleteQuotation,
  useDeleteSales,
} from "@/query-mutations/sales";
import { INVOICE_TYPE_LINK } from "./create-edit-invoice-form";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";

const InvoicePdfActions = ({
  type = "sale",
  invoiceDetails,
  isPdfActions = true,
  disabled = false,
}) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const {
    dropdownOpen,
    dialogOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();
  const router = useRouter();

  const editPermissionKey =
    type === "sale" || type === "sale-return" || type === "estimate"
      ? "edit_sale"
      : "edit_purchase";

  const deletePermissionKey =
    type === "sale" || type === "sale-return" || type === "estimate"
      ? "delete_sale"
      : "delete_purchase";

  const isPermissionEditSaleOrPurchase =
    useStaffPermissionCheck(editPermissionKey);

  const isPermissionDeleteSaleOrPurchase =
    useStaffPermissionCheck(deletePermissionKey);
  return (
    <div>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        {(isPermissionEditSaleOrPurchase ||
          isPermissionDeleteSaleOrPurchase) && (
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <IconButton
                  disabled={disabled}
                  label="invoice actions"
                  intent={isPdfActions ? "neutralOutline" : "ghost"}
                >
                  <VerticalDotsIcon />
                </IconButton>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent title="More Actions" />
          </Tooltip>
        )}
        <DropdownMenuContent align="end" hidden={dialogOpen}>
          {isPdfActions && (
            <>
              {/* <DropdownMenuItem>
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
              <DropdownMenuLabel>Actions</DropdownMenuLabel> */}

              {isPermissionEditSaleOrPurchase && (
                <DropdownMenuItem
                  onSelect={() =>
                    router.push(
                      `${INVOICE_TYPE_LINK[type]}/${invoiceDetails?.idx}`
                    )
                  }
                >
                  <DropdownMenuIcon>
                    <EditIcon />
                  </DropdownMenuIcon>
                  Edit Invoice
                </DropdownMenuItem>
              )}

              {isPermissionDeleteSaleOrPurchase && (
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
              )}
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
  type,
}) {
  const { toast } = useToast();
  const router = useRouter();

  const deleteSalesMutation = useDeleteSales({
    onSuccess: (response) => {
      isPdfActions && router.push(INVOICE_TYPE_LINK[type]);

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

  const deleteQuotationMutation = useDeleteQuotation({
    onSuccess: (response) => {
      isPdfActions && router.push(INVOICE_TYPE_LINK[type]);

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

  const deletePurchaseMutation = useDeletePurchase({
    onSuccess: (response) => {
      isPdfActions && router.push(INVOICE_TYPE_LINK[type]);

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

  const isPending =
    deleteSalesMutation.isPending ||
    deleteQuotationMutation.isPending ||
    deletePurchaseMutation.isPending;

  function deleteInvoice() {
    switch (type) {
      case "sale":
        deleteSalesMutation.mutate(idx);
        break;
      case "sale-return":
        deleteSalesMutation.mutate(idx);
        break;
      case "estimate":
        deleteQuotationMutation.mutate(idx);
        break;
      case "purchase":
        deletePurchaseMutation.mutate(idx);
        break;
      case "purchase-return":
        deletePurchaseMutation.mutate(idx);
    }
  }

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
            disabledAndLoading={isPending}
            intent="outline"
            size="2"
            onClick={deleteInvoice}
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
