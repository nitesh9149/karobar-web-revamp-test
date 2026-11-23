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
  FileCopyIcon,
  SalesIcon,
  SalesOrderIcon,
  SettingsIcon,
  ShareIcon,
  ShoppingCartIcon,
  SmallPurchaseIcon,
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
import { useDeleteDeliveryNote } from "@/features/delivery-note/queries-mutations";
import { useDeleteSalesOrder } from "@/features/sales-order/queries-mutations";
import { useDeletePurchaseOrder } from "@/features/purchase-order/queries-mutations";
import {
  CONVERT_INVOICE_TYPE_LINK,
  CONVERT_INVOICE_TYPE_TITLE,
  INVOICE_TYPE_LINK,
} from "./create-edit-invoice-form";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useDeliveryNoteEnabled } from "@/hooks/use-delivery-note-enabled";
import { useSalesPurchaseOrderEnabled } from "@/hooks/use-sales-purchase-order-enabled";
import { useTranslation } from "next-i18next";

const InvoicePdfActions = ({
  type = "sale",
  invoiceDetails,
  isPdfActions = true,
  disabled = false,
}) => {
  const { t } = useTranslation();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const {
    dropdownOpen,
    dialogOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();
  const router = useRouter();

  const isQuotation = type === "estimate";
  const isDeliveryNote = type === "delivery-note";
  const isSalesOrder = type === "sales-order";
  const isPurchaseOrder = type === "purchase-order";

  const isSaleGroup =
    type === "sale" ||
    type === "sale-return" ||
    type === "sales-order" ||
    isQuotation ||
    isDeliveryNote;

  const createPermissionKey = isSaleGroup ? "create_sale" : "create_purchase";

  const editPermissionKey = isSaleGroup ? "edit_sale" : "edit_purchase";

  const deletePermissionKey = isSaleGroup ? "delete_sale" : "delete_purchase";

  const isDeliveryNoteEnabled = useDeliveryNoteEnabled();
  // While the delivery note setting is off, existing notes can still be viewed,
  // downloaded, edited, converted into a sale and deleted here. Only raising a
  // new note is blocked, which from this menu means Duplicate.
  const isDeliveryNoteCreateBlocked = isDeliveryNote && !isDeliveryNoteEnabled;

  // Same for orders: while the sales/purchase order setting is off, existing
  // orders stay editable, convertible and deletable. Only raising a new order
  // is blocked — Duplicate on an order, and Convert to Sales Order on a
  // quotation.
  const isSalesPurchaseOrderEnabled = useSalesPurchaseOrderEnabled();
  const isOrderCreateBlocked =
    (isSalesOrder || isPurchaseOrder) && !isSalesPurchaseOrderEnabled;

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");

  const isPermissionEditSaleOrPurchase =
    useStaffPermissionCheck(editPermissionKey);

  const isPermissionDeleteSaleOrPurchase =
    useStaffPermissionCheck(deletePermissionKey);

  const isSaleOrPurchase = type === "sale" || type === "purchase";

  const hasCreatePermission = useStaffPermissionCheck(createPermissionKey);

  const isPermissionCreateSaleOrPurchase =
    hasCreatePermission &&
    !isDeliveryNoteCreateBlocked &&
    !isOrderCreateBlocked;

  const isSaleOrPurchaseOrEstimate =
    type === "sale" ||
    type === "purchase" ||
    type === "estimate" ||
    isDeliveryNote ||
    isSalesOrder ||
    isPurchaseOrder;

  // An order is raised into a sale / purchase by patching the order itself.
  const convertOrderLink = isSalesOrder
    ? `/sales-order/convert-to-sale/${invoiceDetails?.idx}`
    : isPurchaseOrder
      ? `/purchase-order/convert-to-purchase/${invoiceDetails?.idx}`
      : null;

  const convertedInvoiceTypeTitle = t(CONVERT_INVOICE_TYPE_TITLE[type]);
  return (
    <div>
      <DropdownMenu
        open={dropdownOpen && !disabled}
        onOpenChange={(open) => setDropdownOpen(open && !disabled)}
      >
        {(isPermissionEditSaleOrPurchase ||
          isPermissionDeleteSaleOrPurchase) && (
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild disabled={disabled}>
                <IconButton
                  disabled={disabled}
                  label="invoice actions"
                  intent={isPdfActions ? "neutralOutline" : "ghost"}
                >
                  <VerticalDotsIcon />
                </IconButton>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent title={t("moreActions")} />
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
                      `${INVOICE_TYPE_LINK[type]}/${invoiceDetails?.idx}`,
                    )
                  }
                >
                  <DropdownMenuIcon>
                    <EditIcon />
                  </DropdownMenuIcon>
                  {t("editInvoice")}
                </DropdownMenuItem>
              )}

              {isQuotation && isPermissionCreateSale && (
                <DropdownMenuItem
                  onSelect={() =>
                    router.push({
                      pathname: `/quotations/convert-to-sale/${invoiceDetails?.idx}`,
                    })
                  }
                >
                  <DropdownMenuIcon>
                    <SmallPurchaseIcon />
                  </DropdownMenuIcon>
                  {t("convertToSale")}
                </DropdownMenuItem>
              )}

              {isQuotation &&
                isPermissionCreateSale &&
                isSalesPurchaseOrderEnabled && (
                  <DropdownMenuItem
                    onSelect={() =>
                      router.push({
                        pathname: `/quotations/convert-to-sales-order/${invoiceDetails?.idx}`,
                      })
                    }
                  >
                    <DropdownMenuIcon>
                      <SalesOrderIcon />
                    </DropdownMenuIcon>
                    {t("convertToSalesOrder")}
                  </DropdownMenuItem>
                )}

              {isDeliveryNote && isPermissionCreateSale && (
                <DropdownMenuItem
                  onSelect={() =>
                    router.push({
                      pathname: `/delivery-note/convert-to-sale/${invoiceDetails?.idx}`,
                    })
                  }
                >
                  <DropdownMenuIcon>
                    <SmallPurchaseIcon />
                  </DropdownMenuIcon>
                  {t("convertToSale")}
                </DropdownMenuItem>
              )}

              {convertOrderLink && hasCreatePermission && (
                <DropdownMenuItem
                  onSelect={() => router.push(convertOrderLink)}
                >
                  <DropdownMenuIcon>
                    <SmallPurchaseIcon />
                  </DropdownMenuIcon>
                  {t(isPurchaseOrder ? "convertToPurchase" : "convertToSale")}
                </DropdownMenuItem>
              )}

              {isPermissionCreateSaleOrPurchase &&
                isSaleOrPurchaseOrEstimate && (
                  <>
                    <DropdownMenuItem
                      onSelect={() =>
                        router.push({
                          pathname: `${INVOICE_TYPE_LINK[type]}/create`,
                          query: {
                            transaction: invoiceDetails?.idx,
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
                              transaction: invoiceDetails?.idx,
                            },
                          })
                        }
                      >
                        <DropdownMenuIcon>
                          {type === "purchase" ? (
                            <ShoppingCartIcon />
                          ) : (
                            <SalesIcon />
                          )}
                        </DropdownMenuIcon>
                        {t("convertToTextFill", {
                          text: convertedInvoiceTypeTitle,
                        })}
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuSeparator />
                  </>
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
                      {t("deleteInvoice")}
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
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();

  const onSuccess = (response) => {
    isPdfActions && router.push(INVOICE_TYPE_LINK[type]);
    const message =
      response?.detail ?? t("deletedSuccessfully", { text: t("invoice") });
    toast({ title: message });
    afterSuccess();
  };

  const onError = ({ response }) => {
    const message =
      response?.non_field_errors?.[0] ?? response?.field_errors?.[0];

    if (message) {
      toast({
        intent: "destructiveOutline",
        title: message || t("somethingWentWrong"),
      });
    }
  };

  const deleteSalesMutation = useDeleteSales({ onSuccess, onError });
  const deleteQuotationMutation = useDeleteQuotation({ onSuccess, onError });
  const deletePurchaseMutation = useDeletePurchase({ onSuccess, onError });
  const deleteDeliveryNoteMutation = useDeleteDeliveryNote({
    onSuccess,
    onError,
  });
  const deleteSalesOrderMutation = useDeleteSalesOrder({ onSuccess, onError });
  const deletePurchaseOrderMutation = useDeletePurchaseOrder({
    onSuccess,
    onError,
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
      case "purchase":
        deletePurchaseMutation.mutate(idx);
        break;
      case "purchase-return":
        deletePurchaseMutation.mutate(idx);
        break;
      case "delivery-note":
        deleteDeliveryNoteMutation.mutate(idx);
        break;
      case "sales-order":
        deleteSalesOrderMutation.mutate(idx);
        break;
      case "purchase-order":
        deletePurchaseOrderMutation.mutate(idx);
        break;
    }
  }

  return (
    <Fragment>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContentBasic
        className="max-w-md"
        title={`${t("deleteTransaction")}?`}
        description={t("deleteTransactionConfirm")}
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            disabledAndLoading={isPending}
            intent="outline"
            size="2"
            onClick={deleteInvoice}
          >
            {t("yesDelete")}
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button intent="danger" size="2">
              {t("cancel")}
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </Fragment>
  );
}

export { InvoicePdfActions };
