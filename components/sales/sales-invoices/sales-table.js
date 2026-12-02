import React, { Fragment, useEffect, useRef, useState } from "react";
import {
  AutoRenewIcon,
  ChevronDown,
  DownloadIcon,
  EditIcon,
  FileCopyIcon,
  PdfIcon,
  PrintIcon,
  SalesIcon,
  ShoppingCartIcon,
  SmallPurchaseIcon,
  TrashIcon,
  VerticalDotIcon,
} from "@/components/icons";
import { IconButton, IconButtonLink } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import {
  getSavedBillingItemTotals,
  sumSavedBillingItemTotals,
} from "../invoice-form-utils";
import {
  BodyMd,
  BodySm,
  BodyXs,
  HeadingMd,
  HeadingSm,
} from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { SalesTableActions } from "./sales-table-actions";
import {
  capitalize,
  cn,
  getDueDuration,
  getShippingDetailLines,
  getTransactionStatusTransKey,
  getTransactionTaxLabel,
  isCurrentBusinessArchived,
} from "@/utils";
import { NoInvoiceEmptyView } from "@/components/no-invoice-empty-view";
import { useInView } from "react-intersection-observer";
import { DateTooltip } from "@/components/date-tooltip";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ImageGridWithPreviews } from "@/components/image-preview";
import {
  Dialog,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import {
  Button,
  ButtonLink,
  buttonVariants,
  ButtonWithLoader,
} from "@/components/ui/button";
import { useTransactionDetail } from "@/features/transaction/queries-mutations";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUploadSkeleton } from "../transactions-form-skeletons";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { CalendarTypeEnum } from "@/config/region";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { useNumberToWordFormatter } from "@/hooks/use-number-to-words-formatter";
import { useBusinessStore } from "@/stores/business";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import {
  INVOICE_TYPE_TITLE,
  INVOICE_TYPE_AMOUNT,
  INVOICE_TYPE_NUMBER,
  INVOICE_TYPE_LINK,
  INVOICE_TYPE_MESSAGE_TITLE,
  INVOICE_TYPE_TITLE_CASH,
  INVOICE_TYPE_DATE,
  CONVERT_INVOICE_TYPE_TITLE,
  CONVERT_INVOICE_TYPE_LINK,
} from "../create-edit-invoice-form";
import Image from "next/image";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import {
  useDeletePurchase,
  useDeleteQuotation,
  useDeleteSales,
} from "@/query-mutations/sales";
import { useDeleteDeliveryNote } from "@/features/delivery-note/queries-mutations";
import { useDeleteSalesOrder } from "@/features/sales-order/queries-mutations";
import { useDeletePurchaseOrder } from "@/features/purchase-order/queries-mutations";
import { useDeliveryNoteEnabled } from "@/hooks/use-delivery-note-enabled";
import { useSalesPurchaseOrderEnabled } from "@/hooks/use-sales-purchase-order-enabled";
import { BALANCE_CLASSNAME_MAPPINGS } from "@/features/parties/constants";
import { getPartyStatus } from "@/features/parties/utils";
import { BALANCE_LABEL_MAPPINGS } from "@/features/parties/components/parties-card";
import { useRouter } from "next/router";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import dynamic from "next/dynamic";
import { useTranslation } from "@/lib/next-i18next";
import { TRANSACTION_STATUS_BADGE_INTENT_MAPPING } from "@/features/transaction/constants";
import { useLanguage } from "@/hooks/use-language";
import { useUserCountry } from "@/hooks/use-user-country";
import { useNumberFormatter } from "@/hooks/use-number-formatter";
import { useDecimalPlaceFormatter } from "@/hooks/use-decimal-place-formatter";
import { MultiUserEntriesSection } from "../multi-user-entries-section";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// The invoice print/download actions pull in the heavy @react-pdf cluster (~2 MB),
// so they load lazily (only when an invoice dialog is opened), not on the list page.
const InvoicePrintDownloadActions = dynamic(
  () => import("../invoice-print-download-actions"),
  { ssr: false },
);

function SalesTable({
  type,
  salesList,
  isLoading,
  hasNextPage,
  fetchNextPage,
}) {
  const { t } = useTranslation();
  const containerRef = useRef();

  const { ref, inView } = useInView({
    rootMargin: "0px 0px 200px 0px",
    root: containerRef.current,
  });

  const isQuotation = type === "estimate";
  // Sales/purchase orders share the same list layout (no status badge, a "Due"
  // column, and an order-specific action cell).
  const isOrder = type === "sales-order" || type === "purchase-order";
  // A delivery note carries no payment, so it drops the status badge and shows
  // its due date where the paid types show the unpaid amount.
  const isDeliveryNote = type === "delivery-note";

  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);

  return (
    <>
      {salesList?.length || isLoading ? (
        <Table ref={containerRef}>
          <TableHeader className="sticky top-0 z-10">
            <TableRow>
              <TableHead>{t(INVOICE_TYPE_NUMBER[type])}</TableHead>
              <TableHead>{t("partyName")}</TableHead>
              <TableHead>{t("date")}</TableHead>
              {!isQuotation && !isOrder && !isDeliveryNote && (
                <TableHead>{t("status")}</TableHead>
              )}
              <TableHead>{t("totalAmount")}</TableHead>
              <TableHead>
                {t(
                  isQuotation
                    ? "validUpto"
                    : isOrder
                      ? "due"
                      : isDeliveryNote
                        ? "dueDate"
                        : "unpaidAmount",
                )}
              </TableHead>
              {!isCurrentBusinessArchived() && (
                <TableHead>{t("action")}</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {!isLoading ? (
              salesList?.map((sale) => (
                <SalesTableRow
                  key={sale.idx}
                  sale={sale}
                  isQuotation={isQuotation}
                  isOrder={isOrder}
                  isDeliveryNote={isDeliveryNote}
                />
              ))
            ) : (
              <TableSkeleton col={7} row={20} />
            )}
            <TableRow ref={ref} />
          </TableBody>
        </Table>
      ) : (
        <div className="py-8">
          <NoInvoiceEmptyView type={type} />
        </div>
      )}
    </>
  );
}

function ViewDueAmountAndPeriod({ totalAmount, usedAmount, dueDate }) {
  const currencyFormatter = useCurrencyPositionFormatter();
  const unpaidAmount = Number(totalAmount) - Number(usedAmount);
  return unpaidAmount ? (
    <Fragment>
      {currencyFormatter(unpaidAmount)}
      <BodyXs className="text-error-hover pt-[6px] font-medium">
        {getDueDuration(new Date(), dueDate)}
      </BodyXs>
    </Fragment>
  ) : (
    TABLE_FALLBACK_TEXT
  );
}

const SalesTableRow = ({ sale, isQuotation, isOrder, isDeliveryNote }) => {
  const { t } = useTranslation();
  const [showSalesDialog, setShowSalesDialog] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [hideSalesModal, setHideSalesModal] = useState(false);

  const {
    idx,
    number,
    manual_number,
    party_details,
    date,
    total_amount,
    used_amount,
    due_date,
    images,
    type,
  } = sale;

  const currencyFormatter = useCurrencyPositionFormatter();
  const translatedInvoiceTitle = t(INVOICE_TYPE_TITLE[type]);
  const statusTransKey = getTransactionStatusTransKey(
    total_amount,
    used_amount,
  );

  const viewPermissionKey =
    type === "sale" ||
    type === "sale-return" ||
    type === "estimate" ||
    type === "sales-order" ||
    type === "delivery-note"
      ? "view_sale"
      : "view_purchase";

  const isPermissionViewSaleOrPurchase =
    useStaffPermissionCheck(viewPermissionKey);

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");

  // While the delivery note setting is off, existing notes stay editable,
  // convertible and deletable — only raising a new one is blocked.
  const isDeliveryNoteEnabled = useDeliveryNoteEnabled();
  const isDeliveryNoteCreateBlocked = isDeliveryNote && !isDeliveryNoteEnabled;

  const isSalesOrder = type === "sales-order";
  const isPurchaseOrder = type === "purchase-order";

  // Same for orders while the sales/purchase order setting is off.
  const isSalesPurchaseOrderEnabled = useSalesPurchaseOrderEnabled();
  const isOrderCreateBlocked =
    (isSalesOrder || isPurchaseOrder) && !isSalesPurchaseOrderEnabled;

  const invoiceNo = manual_number || number;
  return (
    <>
      <TableRow
        className="cursor-pointer"
        onClick={() => {
          setShowSalesDialog(true);
          mixpanel.trackViewTransactionDetail(type);
        }}
      >
        <TableCell>
          <div className="flex flex-col gap-1">
            {invoiceNo}
            <ImageGridWithPreviews
              images={images?.map((image) => image.image)}
            />
          </div>
        </TableCell>
        <TableCell className="max-w-[15rem]">
          {party_details?.name || t(INVOICE_TYPE_TITLE_CASH[type])}
        </TableCell>
        <TableCell>
          <DateTooltip date={date} />
        </TableCell>
        {!isQuotation && !isOrder && !isDeliveryNote && (
          <TableCell>
            <Badge
              intent={TRANSACTION_STATUS_BADGE_INTENT_MAPPING[statusTransKey]}
            >
              {t(statusTransKey)}
            </Badge>
          </TableCell>
        )}
        <TableCell>{currencyFormatter(total_amount)}</TableCell>
        <TableCell>
          {isQuotation || isDeliveryNote ? (
            <>
              {due_date ? <DateTooltip date={due_date} /> : TABLE_FALLBACK_TEXT}
            </>
          ) : (
            <ViewDueAmountAndPeriod
              totalAmount={total_amount}
              usedAmount={used_amount}
              date={date}
              dueDate={due_date}
            />
          )}
        </TableCell>
        {!isCurrentBusinessArchived() && (
          <TableCell
            className={
              isQuotation || isOrder || isDeliveryNote ? "w-[250px] pl-0" : ""
            }
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gap-x-6 flex items-center justify-end w-fit">
              {isPurchaseOrder
                ? isPermissionCreatePurchase && (
                    <ButtonLink
                      size="2"
                      intent="ghost"
                      className="min-w-[10rem] whitespace-nowrap"
                      iconStart={AutoRenewIcon}
                      href={`/purchase-order/convert-to-purchase/${idx}`}
                      onClick={() => {
                        mixpanel.trackViewTransactionAction({
                          type,
                          convert: true,
                        });
                      }}
                    >
                      {t("convertToPurchase")}
                    </ButtonLink>
                  )
                : (isQuotation || isSalesOrder || isDeliveryNote) &&
                  isPermissionCreateSale && (
                    <ButtonLink
                      size="2"
                      intent="ghost"
                      className="min-w-[10rem] whitespace-nowrap"
                      iconStart={AutoRenewIcon}
                      href={
                        isSalesOrder
                          ? `/sales-order/convert-to-sale/${idx}`
                          : isDeliveryNote
                            ? `/delivery-note/convert-to-sale/${idx}`
                            : `/quotations/convert-to-sale/${idx}`
                      }
                      onClick={() => {
                        mixpanel.trackViewTransactionAction({
                          type,
                          convert: true,
                        });
                      }}
                    >
                      {t("convertToSale")}
                    </ButtonLink>
                  )}
              {isPermissionViewSaleOrPurchase && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <IconButtonLink
                      label="Preview Invoice"
                      intent="ghost"
                      href={`/preview-invoice/${type}?invoiceId=${idx}`}
                      onClick={() => {
                        mixpanel.trackViewTransactionAction({
                          type,
                          previewInvoice: true,
                        });
                      }}
                    >
                      <PdfIcon />
                    </IconButtonLink>
                  </TooltipTrigger>
                  <TooltipContent
                    title={t("previewTextFill", {
                      text: translatedInvoiceTitle,
                    })}
                  />
                </Tooltip>
              )}
              <SalesTableActions
                idx={idx}
                type={type}
                disableCreate={
                  isDeliveryNoteCreateBlocked || isOrderCreateBlocked
                }
              >
                <IconButton
                  label="More Actions"
                  intent="neutralSoft"
                  className="bg-transparent"
                >
                  <VerticalDotIcon />
                </IconButton>
              </SalesTableActions>
            </div>
          </TableCell>
        )}
      </TableRow>
      {isPermissionViewSaleOrPurchase && (
        <Dialog open={showSalesDialog} onOpenChange={setShowSalesDialog}>
          <DialogContentBordered
            hidden={openDeleteModal || hideSalesModal}
            className="max-w-[1100px] bg-background"
            title={translatedInvoiceTitle + " #" + invoiceNo}
            headerClassName="bg-secondary rounded-tl-4 rounded-tr-4"
            onEscapeKeyDown={(event) => {
              if (hideSalesModal) {
                event.preventDefault();
              }
            }}
          >
            <SalesDialogContent
              idx={idx}
              type={type}
              openDeleteModal={openDeleteModal}
              setOpenDeleteModal={setOpenDeleteModal}
              afterSuccess={() => {
                setHideSalesModal(true);
              }}
              onImagePreview={(value) => {
                setHideSalesModal(value);
              }}
            />
          </DialogContentBordered>
        </Dialog>
      )}
    </>
  );
};

const SalesDialogContent = ({
  idx,
  type,
  openDeleteModal,
  setOpenDeleteModal,
  partyId = null,
  afterSuccess,
  onImagePreview,
}) => {
  const router = useRouter();
  const country = useUserCountry();
  const dateFormatter = useDateFormatter();
  const nepaliDateFormatter = useDateFormatter(CalendarTypeEnum.bs);
  const adDateFormatter = useDateFormatter(CalendarTypeEnum.ad);
  const { preferences, user } = useUserStore();
  const quantityFormatter = useQuantityFormatter();
  const currencyFormatter = useCurrencyPositionFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const { data: invoiceDetails, isLoading } = useTransactionDetail(idx);

  const { t } = useTranslation();
  const [selectedLanguage] = useLanguage();

  const { business, invoiceSettings, permissions } = useBusinessStore(
    useShallow((state) => ({
      business: state.business,
      invoiceSettings: {
        ...state.settings.invoiceSettings,
        showRemarksOnInvoice:
          state.settings.invoiceSettings.showRemarksOnInvoice ?? true,
      },
      permissions: state.permissions,
    })),
  );
  const numberFormatter = useNumberFormatter();
  const decimalFormatter = useDecimalPlaceFormatter();

  const isQuotation = type === "estimate";
  const isDeliveryNote = type === "delivery-note";
  const isSalesOrder = type === "sales-order";
  const isPurchaseOrder = type === "purchase-order";

  const isDeliveryNoteEnabled = useDeliveryNoteEnabled();
  // While the delivery note setting is off, only raising a new note is blocked.
  const isDeliveryNoteCreateBlocked = isDeliveryNote && !isDeliveryNoteEnabled;

  // Likewise for orders while the sales/purchase order setting is off.
  const isSalesPurchaseOrderEnabled = useSalesPurchaseOrderEnabled();
  const isOrderCreateBlocked =
    (isSalesOrder || isPurchaseOrder) && !isSalesPurchaseOrderEnabled;

  const isSaleGroup =
    type === "sale" ||
    type === "sale-return" ||
    type === "estimate" ||
    type === "sales-order" ||
    type === "delivery-note";

  const createPermissionKey = isSaleGroup ? "create_sale" : "create_purchase";

  const editPermissionKey = isSaleGroup ? "edit_sale" : "edit_purchase";

  const deletePermissionKey = isSaleGroup ? "delete_sale" : "delete_purchase";

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");

  const isPermissionCreateSaleOrPurchase =
    useStaffPermissionCheck(createPermissionKey);

  const isPermissionEditSaleOrPurchase =
    useStaffPermissionCheck(editPermissionKey);

  const isPermissionDeleteSaleOrPurchase =
    useStaffPermissionCheck(deletePermissionKey);

  const isPermissionViewParty = useStaffPermissionCheck(
    `view_${invoiceDetails?.party_details?.party_type}`,
  );

  const convertedInvoiceTypeTitle = t(CONVERT_INVOICE_TYPE_TITLE[type]);

  const isSaleOrPurchase = type === "sale" || type === "purchase";

  // A delivery note or sales order is raised into a sale, and a purchase order
  // into a purchase; each of these patches the record itself.
  const convertDocumentLink = isDeliveryNote
    ? `/delivery-note/convert-to-sale/${idx}`
    : isSalesOrder
      ? `/sales-order/convert-to-sale/${idx}`
      : isPurchaseOrder
        ? `/purchase-order/convert-to-purchase/${idx}`
        : null;

  // A sale/purchase can be duplicated and converted into its counterpart; a
  // delivery note or order can be duplicated and converted (see above).
  const showMoreActions =
    isPermissionCreateSaleOrPurchase &&
    (isSaleOrPurchase || Boolean(convertDocumentLink));

  const { data: paymentMethods } = usePaymentAccounts();
  const accountDetail = paymentMethods?.find(
    (account) => account.idx == invoiceSettings?.defaultAccount,
  );

  const subtotal = Number(invoiceDetails?.billing_total);

  const discountAmount = Number(invoiceDetails?.details.discount_amount);

  const discountPercent = Number(invoiceDetails?.details.discount_amount)
    ? (Number(invoiceDetails?.details.discount_amount) / subtotal) * 100
    : "";

  const discountedAmount = subtotal - discountAmount;

  const taxAmount =
    discountedAmount * (Number(invoiceDetails?.details.tax_percent) / 100);

  const additionalCharges =
    invoiceDetails?.details.meta?.additional_charges || [];

  const roundOff = Number(invoiceDetails?.details.round_off);

  const totalAmount = Number(invoiceDetails?.total_amount);

  const receivedAmount = Number(invoiceDetails?.used_amount);

  const displayTotalAmount =
    totalAmount > 0 ? totalAmount : Number(invoiceDetails?.total_amount);

  const amountDue = totalAmount - receivedAmount;

  const contextValues = {
    t,
    country,
    selectedLanguage,
    permissions,
    preferences,
    business,
    invoiceSettings,
    dateFormatter,
    nepaliDateFormatter,
    adDateFormatter,
    quantityFormatter,
    currencyPositionFormatter,
    numberToWordFormatter,
    numberFormatter,
    decimalFormatter,
  };

  const showDiscountColumn = invoiceDetails?.items.some(
    (item) => Number(item.discount_amount) > 0,
  );
  const billingItemRows = (invoiceDetails?.items ?? []).map(
    getSavedBillingItemTotals,
  );
  const showTaxColumn = billingItemRows.some(({ taxAmount }) => taxAmount > 0);
  // the per row discount and tax are summed up under their columns
  const showBillingItemsSubTotal = showDiscountColumn || showTaxColumn;
  const billingItemsSubTotal = sumSavedBillingItemTotals(billingItemRows);
  const partyStatus = getPartyStatus(invoiceDetails?.party_details.balance);
  const balanceClassName = BALANCE_CLASSNAME_MAPPINGS[partyStatus];
  const balanceLabel = BALANCE_LABEL_MAPPINGS[partyStatus];
  const isPaymentCredit = Number(invoiceDetails?.used_amount) === 0;
  // An order only takes a payment when an advance is recorded on it; without
  // one there is no payment mode to show (not even "credit").
  const showPaymentMode =
    Boolean(invoiceDetails?.from_account_name) &&
    !((isSalesOrder || isPurchaseOrder) && isPaymentCredit);
  // Shipping details belong to delivery notes and orders. A sale converted from
  // one still carries them (for "generate delivery note pdf") but doesn't show
  // them.
  const shippingDetailLines =
    isDeliveryNote || isSalesOrder
      ? getShippingDetailLines(invoiceDetails)
      : null;

  return (
    <>
      {isLoading ? (
        <SalesDialogSkeleton />
      ) : (
        <>
          <div className="pt-4">
            <DialogContentBorderedScrollableArea>
              <section className="py-2 space-y-6">
                <div className="flex justify-between">
                  <ul className="space-y-3">
                    <li className="flex">
                      <BodyMd className="text-default-secondary w-[90px]">
                        {t("party")}:
                      </BodyMd>
                      <BodyMd className="font-medium">
                        {capitalize(invoiceDetails?.party_details.name) ||
                          t(INVOICE_TYPE_TITLE_CASH[type])}
                      </BodyMd>
                    </li>

                    {invoiceDetails?.party_details.address && (
                      <li className="flex">
                        <BodyMd className="text-default-secondary w-[90px]">
                          {t("address")}:
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {invoiceDetails?.party_details.address}
                        </BodyMd>
                      </li>
                    )}

                    {invoiceDetails?.party_details.phone_number && (
                      <li className="flex">
                        <BodyMd className="text-default-secondary w-[90px]">
                          {t("phoneNo")}.
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {invoiceDetails?.party_details.phone_number}
                        </BodyMd>
                      </li>
                    )}

                    {invoiceDetails?.party_details.pan_number && (
                      <li className="flex">
                        <BodyMd className="text-default-secondary w-[90px]">
                          {t(country.panNumberTerm)}.
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {invoiceDetails?.party_details.pan_number}
                        </BodyMd>
                      </li>
                    )}

                    {Math.abs(invoiceDetails?.party_details.balance) > 0 &&
                      isPermissionViewParty && (
                        <li className="flex">
                          <BodyMd className="text-default-secondary w-[90px]">
                            {t("balance")}:
                          </BodyMd>
                          <BodyMd
                            className={cn("font-medium", balanceClassName)}
                          >
                            {currencyFormatter(
                              Math.abs(invoiceDetails?.party_details.balance),
                            )}
                            &nbsp;
                          </BodyMd>
                          {`(${t(balanceLabel)})`}
                        </li>
                      )}
                  </ul>
                  <ul className="space-y-3">
                    <li className="flex">
                      <BodyMd className="text-default-secondary w-[123px]">
                        {t(INVOICE_TYPE_NUMBER[invoiceDetails?.type])} :
                      </BodyMd>
                      <BodyMd className="font-medium">
                        #
                        {invoiceDetails?.manual_number
                          ? invoiceDetails?.manual_number
                          : invoiceDetails?.number}
                      </BodyMd>
                    </li>
                    <li className="flex">
                      <BodyMd className="text-default-secondary w-[123px]">
                        {t(INVOICE_TYPE_DATE[invoiceDetails?.type])}:
                      </BodyMd>
                      <BodyMd className="font-medium">
                        {dateFormatter(new Date(invoiceDetails.date))}
                      </BodyMd>
                    </li>
                    {showPaymentMode && (
                      <li className="flex max-w-[25rem]">
                        <BodyMd className="text-default-secondary w-[123px] flex-shrink-0">
                          {t("paymentMode")}:
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {isPaymentCredit
                            ? t("credit")
                            : invoiceDetails.from_account_name}
                        </BodyMd>
                      </li>
                    )}
                    {invoiceDetails.due_date && (
                      <li className="flex">
                        <BodyMd className="text-default-secondary w-[123px]">
                          {t(isQuotation ? "validUpto" : "dueDate")}:
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {dateFormatter(new Date(invoiceDetails.due_date))}
                        </BodyMd>
                      </li>
                    )}
                  </ul>
                </div>

                {invoiceDetails?.items.length > 0 ? (
                  <Table containerClassName="max-h-full">
                    <TableHeader>
                      <TableRow>
                        <TableHead className="border-r border-soft">
                          {t("sn")}
                        </TableHead>
                        <TableHead className="border-r border-soft">
                          {t("name")}
                        </TableHead>
                        <TableHead className="border-r border-soft text-center">
                          {t("quantity")}
                        </TableHead>
                        <TableHead className="border-r border-soft text-right">
                          {t("rate")}
                        </TableHead>
                        {showDiscountColumn && (
                          <TableHead className="border-r border-soft text-right">
                            {t("discount")}
                          </TableHead>
                        )}
                        {showTaxColumn && (
                          <TableHead className="border-r border-soft text-right">
                            {t("tax")}
                          </TableHead>
                        )}
                        <TableHead className="text-right">
                          {t("amount")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoiceDetails.items.map((item, index) => {
                        const {
                          discountAmount: itemDiscountAmount,
                          discountPercent,
                          taxAmount: itemTaxAmount,
                          taxLabel,
                          amount: itemTotal,
                        } = billingItemRows[index];
                        return (
                          <TableRow key={item.idx}>
                            <TableCell className="border-r border-soft">
                              {index + 1}
                            </TableCell>
                            <TableCell className="border-r border-soft break-all max-w-40">
                              {item.item_name}
                            </TableCell>
                            <TableCell className="border-r border-soft text-center">
                              <p className="text-nowrap">
                                {quantityFormatter(item?.quantity ?? 0)}{" "}
                                {item?.secondary_unit
                                  ? item?.secondary_unit_title
                                  : item?.primary_unit_title}
                              </p>
                            </TableCell>
                            <TableCell className="border-r border-soft text-right">
                              {currencyFormatter(item.rate)}
                            </TableCell>
                            {showDiscountColumn && (
                              <TableCell className="border-r border-soft text-right">
                                {itemDiscountAmount > 0 ? (
                                  <>
                                    <p className="text-nowrap">
                                      {currencyFormatter(itemDiscountAmount)}
                                    </p>
                                    <p className="text-default-secondary text-12">{`(${numberFormatter(
                                      decimalFormatter(
                                        Number(discountPercent.toFixed(2)),
                                      ),
                                    )}%)`}</p>
                                  </>
                                ) : (
                                  TABLE_FALLBACK_TEXT
                                )}
                              </TableCell>
                            )}
                            {showTaxColumn && (
                              <TableCell className="border-r border-soft text-right">
                                {itemTaxAmount > 0 ? (
                                  <>
                                    <p className="text-nowrap">
                                      {currencyFormatter(itemTaxAmount)}
                                    </p>
                                    {/* a long rate name truncates, in full
                                        on hover */}
                                    <p
                                      className="ml-auto max-w-40 truncate text-default-secondary text-12"
                                      title={taxLabel}
                                    >
                                      ({taxLabel})
                                    </p>
                                  </>
                                ) : (
                                  TABLE_FALLBACK_TEXT
                                )}
                              </TableCell>
                            )}
                            <TableCell className="text-right">
                              {currencyFormatter(itemTotal)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                    {showBillingItemsSubTotal && (
                      <TableFooter className="bg-secondary/50 border-disabled">
                        <TableRow className="hover:bg-transparent">
                          <TableCell className="border-r border-soft" />
                          <TableCell
                            colSpan={3}
                            className="border-r border-soft font-medium"
                          >
                            {t("subTotal")}
                          </TableCell>
                          {showDiscountColumn && (
                            <TableCell className="border-r border-soft text-right font-medium">
                              {currencyFormatter(
                                billingItemsSubTotal.discountAmount,
                              )}
                            </TableCell>
                          )}
                          {showTaxColumn && (
                            <TableCell className="border-r border-soft text-right font-medium">
                              {currencyFormatter(
                                billingItemsSubTotal.taxAmount,
                              )}
                            </TableCell>
                          )}
                          <TableCell className="text-right font-medium">
                            {currencyFormatter(billingItemsSubTotal.amount)}
                          </TableCell>
                        </TableRow>
                      </TableFooter>
                    )}
                  </Table>
                ) : (
                  <hr className="border border-border" />
                )}

                <div className="flex justify-between">
                  <div className="flex flex-col gap-6 max-w-[50%] justify-end">
                    {invoiceDetails?.note && (
                      <div>
                        <HeadingSm>{t("remarks")}</HeadingSm>
                        <BodyMd>{invoiceDetails?.note}</BodyMd>
                      </div>
                    )}

                    {shippingDetailLines && (
                      <div>
                        <BodySm className="text-default font-semibold mb-2">
                          {t("shippingDetails")}
                        </BodySm>
                        {shippingDetailLines.map((line, index) => (
                          <BodySm key={index}>{line}</BodySm>
                        ))}
                      </div>
                    )}

                    {invoiceDetails?.images.length > 0 && (
                      <div>
                        <HeadingSm className="mb-1">{t("images")}</HeadingSm>

                        <ImageGridWithPreviews
                          imageClassName="w-16 h-16"
                          onOpen={() => {
                            onImagePreview(true);
                          }}
                          onClose={() => {
                            onImagePreview(false);
                          }}
                          images={invoiceDetails?.images?.map(
                            (image) => image.image,
                          )}
                        />
                      </div>
                    )}
                    <MultiUserEntriesSection
                      userActions={invoiceDetails?.user_actions}
                    />
                  </div>
                  <ul className="space-y-3 min-w-[20rem]">
                    {invoiceDetails.billing_total > 0 && (
                      <li className="flex justify-between">
                        <BodyMd className="text-default-secondary">
                          {t("subTotal")}:
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {currencyFormatter(invoiceDetails.billing_total)}
                        </BodyMd>
                      </li>
                    )}
                    {Number(invoiceDetails?.details.discount_amount) > 0 && (
                      <li className="flex justify-between">
                        <BodyMd className="text-default-secondary">
                          {t("discount")} (
                          {numberFormatter(
                            decimalFormatter(
                              Number(discountPercent.toFixed(2)),
                            ),
                          )}
                          %):
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {currencyFormatter(discountAmount)}
                        </BodyMd>
                      </li>
                    )}
                    {invoiceDetails?.details.tax_percent !== null && (
                      <li className="flex justify-between gap-2">
                        {/* the rate's saved name (with its percent when the
                            name has none), or the percent without a name; a
                            long name truncates, in full on hover */}
                        <BodyMd
                          className="text-default-secondary min-w-0 truncate"
                          title={getTransactionTaxLabel(
                            invoiceDetails?.details,
                            `${Number(invoiceDetails?.details.tax_percent)}%`,
                          )}
                        >
                          {t("tax")} (
                          {getTransactionTaxLabel(
                            invoiceDetails?.details,
                            `${Number(invoiceDetails?.details.tax_percent)}%`,
                          )}
                          ):
                        </BodyMd>
                        <BodyMd className="font-medium flex-shrink-0">
                          {currencyFormatter(taxAmount)}
                        </BodyMd>
                      </li>
                    )}
                    {additionalCharges.map((charge, i) => (
                      <li key={i} className="flex justify-between">
                        <BodyMd className="text-default-secondary max-w-[20rem]">
                          {charge.title}
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {currencyFormatter(charge.charge)}
                        </BodyMd>
                      </li>
                    ))}
                    {Math.abs(roundOff) > 0 && (
                      <li className="flex justify-between">
                        <BodyMd className="text-default-secondary">
                          {t("roundOff")} {Number(roundOff) > 0 ? "(+)" : "(-)"}
                          :
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {currencyFormatter(Math.abs(roundOff))}
                        </BodyMd>
                      </li>
                    )}
                    <li
                      className={cn(
                        "flex justify-between",
                        isDeliveryNote &&
                          "border-t-[1px] border-b-[1px] py-2 border-border border-dotted",
                      )}
                    >
                      {isDeliveryNote ? (
                        <>
                          <HeadingMd>{t("totalAmount")}:</HeadingMd>
                          <HeadingMd>
                            {currencyFormatter(displayTotalAmount)}
                          </HeadingMd>
                        </>
                      ) : (
                        <>
                          <BodyMd className="text-default-secondary">
                            {t("totalAmount")}:
                          </BodyMd>
                          <BodyMd className="font-medium">
                            {currencyFormatter(displayTotalAmount)}
                          </BodyMd>
                        </>
                      )}
                    </li>
                    {!isQuotation && !isDeliveryNote && (
                      <li className="flex justify-between">
                        <BodyMd className="text-default-secondary">
                          {t(INVOICE_TYPE_AMOUNT[invoiceDetails?.type])}{" "}
                          {t("amount")}:
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {currencyFormatter(receivedAmount)}
                        </BodyMd>
                      </li>
                    )}
                    {amountDue > 0 && !isQuotation && !isDeliveryNote && (
                      <li className="flex justify-between border-t-[1px] border-b-[1px] py-2 border-border border-dotted">
                        <HeadingMd>{t("amountDue")}:</HeadingMd>
                        <HeadingMd>{currencyFormatter(amountDue)}</HeadingMd>
                      </li>
                    )}
                  </ul>
                </div>
              </section>
            </DialogContentBorderedScrollableArea>
          </div>
          {!isCurrentBusinessArchived() && (
            <DialogFooterBordered
              className={
                (isQuotation && isPermissionCreateSale) || showMoreActions
                  ? "justify-between"
                  : "justify-end"
              }
            >
              {isQuotation && isPermissionCreateSale && (
                <ButtonLink
                  size="2"
                  intent="ghost"
                  className="min-w-[10rem] whitespace-nowrap"
                  iconStart={AutoRenewIcon}
                  href={`/quotations/convert-to-sale/${idx}`}
                  onClick={() => {
                    mixpanel.trackViewTransactionAction({
                      type,
                      convert: true,
                    });
                  }}
                >
                  {t("convertToSale")}
                </ButtonLink>
              )}

              {showMoreActions && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      className="font-normal text-default-secondary"
                      size="2"
                      iconEnd={ChevronDown}
                      intent="outline"
                    >
                      {t("moreActions")}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" side="top">
                    {convertDocumentLink && (
                      <DropdownMenuItem
                        onSelect={() => router.push(convertDocumentLink)}
                      >
                        <DropdownMenuIcon>
                          <SmallPurchaseIcon />
                        </DropdownMenuIcon>
                        {t(
                          isPurchaseOrder
                            ? "convertToPurchase"
                            : "convertToSale",
                        )}
                      </DropdownMenuItem>
                    )}

                    {!isDeliveryNoteCreateBlocked && !isOrderCreateBlocked && (
                      <DropdownMenuItem
                        onSelect={() =>
                          router.push({
                            pathname: `${INVOICE_TYPE_LINK[type]}/create`,
                            query: {
                              transaction: invoiceDetails.idx,
                            },
                          })
                        }
                      >
                        <DropdownMenuIcon>
                          <FileCopyIcon />
                        </DropdownMenuIcon>
                        {t("duplicateTransaction")}
                      </DropdownMenuItem>
                    )}

                    {isSaleOrPurchase && (
                      <DropdownMenuItem
                        onSelect={() =>
                          router.push({
                            pathname: `${CONVERT_INVOICE_TYPE_LINK[type]}/create`,
                            query: {
                              transaction: invoiceDetails.idx,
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
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              <div className="flex gap-2">
                {isPermissionDeleteSaleOrPurchase && (
                  <AlertDialogDeleteInvoice
                    idx={idx}
                    type={type}
                    openDeleteModal={openDeleteModal}
                    setOpenDeleteModal={setOpenDeleteModal}
                    afterSuccess={() => {
                      afterSuccess();
                    }}
                  />
                )}

                {isPermissionEditSaleOrPurchase && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <IconButton
                        autoFocus
                        label="Edit Invoice"
                        intent="neutralOutline"
                        className="bg-transparent"
                        onClick={() => {
                          const routeLink = `${INVOICE_TYPE_LINK[type]}/${idx}`;
                          const routeParty = partyId
                            ? `?partyId=${partyId}`
                            : "";
                          router.push(routeLink + routeParty);
                        }}
                      >
                        <EditIcon />
                      </IconButton>
                    </TooltipTrigger>
                    <TooltipContent title="editInvoice" />
                  </Tooltip>
                )}

                {isPermissionCreateSale && isQuotation && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <IconButton
                        label="Duplicate Transaction"
                        intent="neutralOutline"
                        className="bg-transparent"
                        onClick={() => {
                          router.push({
                            pathname: `${INVOICE_TYPE_LINK[type]}/create`,
                            query: {
                              transaction: invoiceDetails.idx,
                            },
                          });
                        }}
                      >
                        <FileCopyIcon />
                      </IconButton>
                    </TooltipTrigger>
                    <TooltipContent title="duplicateTransaction" />
                  </Tooltip>
                )}

                <InvoicePrintDownloadActions
                  type={type}
                  isQuotation={isQuotation}
                  invoiceDetails={invoiceDetails}
                  invoiceSettings={invoiceSettings}
                  isLoading={isLoading}
                  business={business}
                  user={user}
                  accountDetail={accountDetail}
                  contextValues={contextValues}
                />
              </div>
            </DialogFooterBordered>
          )}
        </>
      )}
    </>
  );
};

const AlertDialogDeleteInvoice = ({
  idx,
  type,
  openDeleteModal,
  setOpenDeleteModal,
  afterSuccess,
}) => {
  const { toast } = useToast();
  const { t } = useTranslation();

  const deleteSalesMutation = useDeleteSales({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: t("deletedSuccessfully", {
          text: t(INVOICE_TYPE_MESSAGE_TITLE[type]),
        }),
      });
      afterSuccess();
      setOpenDeleteModal(false);
    },
  });

  const deleteQuotationMutation = useDeleteQuotation({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: t("deletedSuccessfully", {
          text: t(INVOICE_TYPE_MESSAGE_TITLE[type]),
        }),
      });
      afterSuccess();
      setOpenDeleteModal(false);
    },
  });

  const deletePurchaseMutation = useDeletePurchase({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: t("deletedSuccessfully", {
          text: t(INVOICE_TYPE_MESSAGE_TITLE[type]),
        }),
      });
      afterSuccess();
      setOpenDeleteModal(false);
    },
  });

  const deleteDeliveryNoteMutation = useDeleteDeliveryNote({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: t("deletedSuccessfully", {
          text: t(INVOICE_TYPE_MESSAGE_TITLE[type]),
        }),
      });
      afterSuccess();
      setOpenDeleteModal(false);
    },
  });

  const deleteSalesOrderMutation = useDeleteSalesOrder({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: t("deletedSuccessfully", {
          text: t(INVOICE_TYPE_MESSAGE_TITLE[type]),
        }),
      });
      afterSuccess();
      setOpenDeleteModal(false);
    },
  });

  const deletePurchaseOrderMutation = useDeletePurchaseOrder({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: t("deletedSuccessfully", {
          text: t(INVOICE_TYPE_MESSAGE_TITLE[type]),
        }),
      });
      afterSuccess();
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
    <AlertDialog open={openDeleteModal} onOpenChange={setOpenDeleteModal}>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              label="Delete Invoice"
              intent="neutralOutline"
              className="bg-transparent"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="deleteInvoice" />
      </Tooltip>
      <AlertDialogContentBasic
        className="max-w-[432px]"
        title={`${t("deleteFill", { text: t(INVOICE_TYPE_TITLE[type]) })}?`}
        description="deleteTransactionConfirm"
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            disabledAndLoading={isPending}
            onClick={deleteInvoice}
            size="2"
            intent="outline"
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

const SalesDialogSkeleton = () => {
  const { t } = useTranslation();
  return (
    <>
      <DialogContentBorderedScrollableArea>
        <section className="py-6 space-y-6">
          <div className="flex justify-between">
            <ul className="space-y-3 w-[200px]">
              <li className="flex gap-4">
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
              </li>
              <li className="flex gap-4">
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
              </li>
              <li className="flex gap-4">
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
              </li>
            </ul>
            <ul className="space-y-3 w-[200px]">
              <li className="flex gap-4">
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
              </li>
              <li className="flex gap-4">
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
              </li>
              <li className="flex gap-4">
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
              </li>
            </ul>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="border-r border-soft">S.N</TableHead>
                <TableHead className="border-r border-soft">
                  {t("name")}
                </TableHead>
                <TableHead className="border-r border-soft">
                  {t("quantity")}
                </TableHead>
                <TableHead className="border-r border-soft">
                  {t("rate")}
                </TableHead>
                <TableHead className="border-r border-soft">
                  {t("discount")}
                </TableHead>
                <TableHead>{t("amount")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableSkeleton col={6} row={4} />
            </TableBody>
          </Table>
          <div className="flex justify-between">
            <ImageUploadSkeleton />
            <ul className="space-y-3 w-[200px]">
              <li className="flex gap-4">
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
              </li>
              <li className="flex gap-4">
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
              </li>
              <li className="flex gap-4">
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
                <Skeleton className="h-2.5 rounded-5 w-2/5" />
              </li>
            </ul>
          </div>
        </section>
      </DialogContentBorderedScrollableArea>
      <DialogFooterBordered>
        <Skeleton className="w-24 h-9 rounded-3" />
        <Skeleton className="w-24 h-9 rounded-3" />
      </DialogFooterBordered>
    </>
  );
};

export { SalesTable, ViewDueAmountAndPeriod, SalesDialogContent };
