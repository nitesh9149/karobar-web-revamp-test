"use client";
import {
  DeliveryNoteIcon,
  EditIcon,
  FileCopyIcon,
  SalesIcon,
  SalesOrderIcon,
  ShoppingCartIcon,
  TrashIcon,
} from "@/components/icons";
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
  DropdownMenuSeparator,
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
import { useDeleteDeliveryNote } from "@/features/delivery-note/queries-mutations";
import { useDeleteSalesOrder } from "@/features/sales-order/queries-mutations";
import { useDeletePurchaseOrder } from "@/features/purchase-order/queries-mutations";
import { useToast } from "@/hooks/use-toast";
import {
  CONVERT_INVOICE_TYPE_LINK,
  CONVERT_INVOICE_TYPE_TITLE,
  INVOICE_TYPE_LINK,
  INVOICE_TYPE_MESSAGE_TITLE,
  INVOICE_TYPE_TITLE,
} from "../create-edit-invoice-form";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useSalesPurchaseOrderEnabled } from "@/hooks/use-sales-purchase-order-enabled";
import { useTranslation } from "next-i18next";

// `disableCreate` drops the items that would raise a new transaction (currently
// just Duplicate). Used for delivery notes and orders while their transaction
// setting is off: existing ones stay editable and deletable, only creation stops.
function SalesTableActions({ children, idx, type, disableCreate = false }) {
  const { t } = useTranslation();
  // converting a quotation raises a new sales order
  const isSalesPurchaseOrderEnabled = useSalesPurchaseOrderEnabled();
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const {
    dropdownOpen,
    dialogOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();
  const router = useRouter();

  const isSaleGroup =
    type === "sale" ||
    type === "sale-return" ||
    type === "estimate" ||
    type === "sales-order" ||
    type === "delivery-note";

  const createPermissionKey = isSaleGroup ? "create_sale" : "create_purchase";

  const editPermissionKey = isSaleGroup ? "edit_sale" : "edit_purchase";

  const deletePermissionKey = isSaleGroup ? "delete_sale" : "delete_purchase";

  const isPermissionCreateSaleOrPurchase =
    useStaffPermissionCheck(createPermissionKey) && !disableCreate;

  const isPermissionEditSaleOrPurchase =
    useStaffPermissionCheck(editPermissionKey);

  const isPermissionDeleteSaleOrPurchase =
    useStaffPermissionCheck(deletePermissionKey);

  const isPermissionViewSale = useStaffPermissionCheck("view_sale");

  const translatedInvoiceTypeTitle = t(INVOICE_TYPE_TITLE[type]);

  const convertedInvoiceTypeTitle = t(CONVERT_INVOICE_TYPE_TITLE[type]);

  const isSaleOrPurchase = type === "sale" || type === "purchase";
  // a delivery note pdf is only ever generated off a sales invoice
  const canGenerateDeliveryNotePdf = type === "sale" && isPermissionViewSale;
  const isSaleOrPurchaseOrEstimate =
    type === "sale" ||
    type === "purchase" ||
    type === "estimate" ||
    type === "sales-order" ||
    type === "purchase-order" ||
    type === "delivery-note";

  // Duplicate (and the convert items nested with it) needs the create permission
  const canCreateFromTransaction =
    isPermissionCreateSaleOrPurchase && isSaleOrPurchaseOrEstimate;

  // the trigger shows whenever at least one item in the menu would render, so
  // a staff without edit/delete can still duplicate, convert or print a delivery
  // note, and the menu never opens empty
  const hasAnyAction =
    isPermissionEditSaleOrPurchase ||
    canCreateFromTransaction ||
    canGenerateDeliveryNotePdf ||
    isPermissionDeleteSaleOrPurchase;

  return (
    <>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        {hasAnyAction && (
          <Tooltip>
            <DropdownMenuTrigger asChild>
              <TooltipTrigger asChild>{children}</TooltipTrigger>
            </DropdownMenuTrigger>
            <TooltipContent title="moreActions" />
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

          {canCreateFromTransaction && (
            <>
              <DropdownMenuItem
                onSelect={() =>
                  router.push({
                    pathname: `${INVOICE_TYPE_LINK[type]}/create`,
                    query: {
                      transaction: idx,
                    },
                  })
                }
              >
                <DropdownMenuIcon>
                  <FileCopyIcon />
                </DropdownMenuIcon>
                {t("duplicateTransaction")}
              </DropdownMenuItem>

              {isSaleOrPurchase && (
                <DropdownMenuItem
                  onSelect={() =>
                    router.push({
                      pathname: `${CONVERT_INVOICE_TYPE_LINK[type]}/create`,
                      query: {
                        transaction: idx,
                      },
                    })
                  }
                >
                  <DropdownMenuIcon>
                    {type === "purchase" ? <ShoppingCartIcon /> : <SalesIcon />}
                  </DropdownMenuIcon>
                  {t("convertToTextFill", { text: convertedInvoiceTypeTitle })}
                </DropdownMenuItem>
              )}

              {type === "estimate" && isSalesPurchaseOrderEnabled && (
                <DropdownMenuItem
                  onSelect={() =>
                    router.push({
                      pathname: "/quotations/convert-to-sales-order/[id]",
                      query: {
                        id: idx,
                      },
                    })
                  }
                >
                  <DropdownMenuIcon>
                    <SalesOrderIcon />
                  </DropdownMenuIcon>
                  {t("convertToTextFill", { text: convertedInvoiceTypeTitle })}
                </DropdownMenuItem>
              )}
            </>
          )}

          {canGenerateDeliveryNotePdf && (
            <DropdownMenuItem
              onSelect={() =>
                router.push({
                  pathname: `/preview-invoice/${type}`,
                  query: {
                    invoiceId: idx,
                    documentType: "delivery-note",
                  },
                })
              }
            >
              <DropdownMenuIcon>
                <DeliveryNoteIcon />
              </DropdownMenuIcon>
              {t("generateDeliveryNotePdf")}
            </DropdownMenuItem>
          )}

          {isPermissionDeleteSaleOrPurchase &&
            (canCreateFromTransaction || canGenerateDeliveryNotePdf) && (
              <DropdownMenuSeparator />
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

  const deleteDeliveryNoteMutation = useDeleteDeliveryNote({
    onSuccess() {
      toast({ intent: "successOutline", title: toastTitle });
      setOpenDeleteModal(false);
    },
  });

  const deleteSalesOrderMutation = useDeleteSalesOrder({
    onSuccess() {
      toast({ intent: "successOutline", title: toastTitle });
      setOpenDeleteModal(false);
    },
  });

  const deletePurchaseOrderMutation = useDeletePurchaseOrder({
    onSuccess() {
      toast({ intent: "successOutline", title: toastTitle });
      setOpenDeleteModal(false);
    },
  });

  const isPending =
    deleteSalesMutation.isPending ||
    deleteQuotationMutation.isPending ||
    deletePurchaseMutation.isPending ||
    deleteDeliveryNoteMutation.isPending ||
    deleteSalesOrderMutation.isPending ||
    deletePurchaseOrderMutation.isPending;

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
      case "sales-order":
        deleteSalesOrderMutation.mutate(idx);
        break;
      case "purchase-order":
        deletePurchaseOrderMutation.mutate(idx);
        break;
      case "purchase":
        deletePurchaseMutation.mutate(idx);
        break;
      case "purchase-return":
        deletePurchaseMutation.mutate(idx);
        break;
      case "delivery-note":
        deleteDeliveryNoteMutation.mutate(idx);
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
