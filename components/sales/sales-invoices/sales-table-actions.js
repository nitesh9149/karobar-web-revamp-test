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
import { useTranslation } from "next-i18next";

function SalesTableActions({ children, idx, type }) {
  const { t } = useTranslation();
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

  const translatedInvoiceTypeTitle = t(INVOICE_TYPE_TITLE[type]);

  return (
    <>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        {(isPermissionEditSaleOrPurchase ||
          isPermissionDeleteSaleOrPurchase) && (
          <Tooltip>
            <DropdownMenuTrigger asChild>
              <TooltipTrigger asChild>{children}</TooltipTrigger>
            </DropdownMenuTrigger>
            <TooltipContent title={t("moreActions")} />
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
              {t("editTextFill", { text: translatedInvoiceTypeTitle })}
            </DropdownMenuItem>
          )}
          {isPermissionDeleteSaleOrPurchase && (
            <AlertDialogDeleteInvoice
              idx={idx}
              type={type}
              openDeleteModal={openDeleteModal}
              setOpenDeleteModal={() => {
                setOpenDeleteModal(!openDeleteModal);
                handleDialogItemOpenChange(!openDeleteModal);
              }}
            />
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

const AlertDialogDeleteInvoice = ({
  idx,
  type,
  openDeleteModal,
  setOpenDeleteModal,
}) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const translatedInvoiceTypeTitle = t(INVOICE_TYPE_TITLE[type]);
  const invoiceMessageTitle = t(INVOICE_TYPE_MESSAGE_TITLE[type]);
  const toastTitle = t("deletedSuccessfully", { text: invoiceMessageTitle });

  const deleteSalesMutation = useDeleteSales({
    onSuccess() {
      setOpenDeleteModal(false);
      toast({ intent: "successOutline", title: toastTitle });
    },
  });

  const deleteQuotationMutation = useDeleteQuotation({
    onSuccess() {
      toast({ intent: "successOutline", title: toastTitle });
      setOpenDeleteModal(false);
    },
  });

  const deletePurchaseMutation = useDeletePurchase({
    onSuccess() {
      toast({ intent: "successOutline", title: toastTitle });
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
        <DropdownMenuItem intent="error" onSelect={(e) => e.preventDefault()}>
          <DropdownMenuIcon>
            <TrashIcon />
          </DropdownMenuIcon>
          {t("deleteTextFill", { text: translatedInvoiceTypeTitle })}
        </DropdownMenuItem>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        className="max-w-[432px]"
        description={`${t("deleteTransactionConfirm")}`}
        title={`${t("deleteTextFill", { text: translatedInvoiceTypeTitle })}?`}
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            size="2"
            intent="outline"
            onClick={deleteInvoice}
            disabledAndLoading={isPending}
          >
            {t("yesDelete")}
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button size="2" intent="danger">
              {t("cancel")}
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

export { SalesTableActions, AlertDialogDeleteInvoice };
