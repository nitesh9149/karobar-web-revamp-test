"use client";
import { EditIcon, TrashIcon } from "@/components/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/router";
import {
  useDeletePurchase,
  useDeleteQuotation,
  useDeleteSales,
} from "@/query-mutations/sales";
import { useToast } from "@/hooks/use-toast";
import {
  INVOICE_TYPE_LINK,
  INVOICE_TYPE_MESSAGE_TITLE,
  INVOICE_TYPE_TITLE,
} from "../create-edit-invoice-form";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";

function SalesTableActions({ children, idx, type }) {
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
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
    <>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        {(isPermissionEditSaleOrPurchase ||
          isPermissionDeleteSaleOrPurchase) && (
          <Tooltip>
            <DropdownMenuTrigger asChild>
              <TooltipTrigger asChild>{children}</TooltipTrigger>
            </DropdownMenuTrigger>
            <TooltipContent title="More Actions" />
          </Tooltip>
        )}
        <DropdownMenuContent align="end" hidden={dialogOpen}>
          {isPermissionEditSaleOrPurchase && (
            <DropdownMenuItem
              onSelect={() => router.push(INVOICE_TYPE_LINK[type] + "/" + idx)}
            >
              <DropdownMenuIcon>
                <EditIcon />
              </DropdownMenuIcon>
              Edit {INVOICE_TYPE_TITLE[type]}
            </DropdownMenuItem>
          )}
          {isPermissionDeleteSaleOrPurchase && (
            <AlertDialogDeleteInvoice
              openDeleteModal={openDeleteModal}
              setOpenDeleteModal={() => {
                setOpenDeleteModal(!openDeleteModal);
                handleDialogItemOpenChange(!openDeleteModal);
              }}
              type={type}
              idx={idx}
            />
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
const AlertDialogDeleteInvoice = ({
  openDeleteModal,
  setOpenDeleteModal,
  afterSuccess,
  type,
  idx,
}) => {
  const { toast } = useToast();

  const deleteSalesMutation = useDeleteSales({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: `${INVOICE_TYPE_MESSAGE_TITLE[type]} deleted successfully!`,
      });
      afterSuccess();
      setOpenDeleteModal(false);
    },
  });

  const deleteQuotationMutation = useDeleteQuotation({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: `${INVOICE_TYPE_MESSAGE_TITLE[type]} deleted successfully!`,
      });
      afterSuccess();
      setOpenDeleteModal(false);
    },
  });

  const deletePurchaseMutation = useDeletePurchase({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: `${INVOICE_TYPE_MESSAGE_TITLE[type]} deleted successfully!`,
      });
      afterSuccess();
      setOpenDeleteModal(false);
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
    <AlertDialog open={openDeleteModal} onOpenChange={setOpenDeleteModal}>
      <AlertDialogTrigger asChild>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
          }}
          intent="error"
        >
          <DropdownMenuIcon>
            <TrashIcon />
          </DropdownMenuIcon>
          Delete {INVOICE_TYPE_TITLE[type]}
        </DropdownMenuItem>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        title={`Delete ${INVOICE_TYPE_TITLE[type]}?`}
        description="Are you sure you want to delete this transaction? The transaction
    cannot be recovered once it has been deleted."
        className="max-w-[432px]"
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            disabledAndLoading={isPending}
            onClick={deleteInvoice}
            size="2"
            intent="outline"
          >
            Yes, Delete
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button size="2" intent="danger">
              Cancel
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

export { SalesTableActions, AlertDialogDeleteInvoice };
