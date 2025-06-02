import React, { Fragment, useEffect, useRef, useState } from "react";
import {
  AutoRenewIcon,
  DownloadIcon,
  EditIcon,
  PdfIcon,
  PrintIcon,
  TrashIcon,
  VerticalDotIcon,
} from "@/components/icons";
import { IconButton, IconButtonLink } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import {
  BodyMd,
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
  getTransactionStatus,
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
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { BlobProvider, PDFDownloadLink } from "@react-pdf/renderer";
import { BridgeContextProvider } from "@/context/bridge-context";
import {
  CompactPreviewInvoicePdf,
  StandardPreviewInvoicePdf,
  ThermalPreviewInvoicePdf,
} from "../preview-invoice-sales-purchase-pdf";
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
import { BALANCE_CLASSNAME_MAPPINGS } from "@/features/parties/constants";
import { getPartyStatus } from "@/features/parties/utils";
import { BALANCE_LABEL_MAPPINGS } from "@/features/parties/components/parties-card";
import { useRouter } from "next/router";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import ThermalPrinterButton from "@/components/ReceiptPrinter";

function SalesTable({
  type,
  salesList,
  isLoading,
  hasNextPage,
  fetchNextPage,
}) {
  const containerRef = useRef();

  const { ref, inView } = useInView({
    rootMargin: "0px 0px 200px 0px",
    root: containerRef.current,
  });

  const isQuotation = type === "estimate";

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
              <TableHead>{INVOICE_TYPE_NUMBER[type]}</TableHead>
              <TableHead>Party Name</TableHead>
              <TableHead>Date</TableHead>
              {!isQuotation && <TableHead>Status</TableHead>}
              <TableHead>Total Amount</TableHead>
              <TableHead>
                {isQuotation ? "Valid Upto" : "Unpaid Amount"}
              </TableHead>
              {!isCurrentBusinessArchived() && <TableHead>Action</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {!isLoading ? (
              salesList?.map((sale) => (
                <SalesTableRow
                  key={sale.idx}
                  sale={sale}
                  isQuotation={isQuotation}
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
          <NoInvoiceEmptyView />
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

const SalesTableRow = ({ sale, isQuotation }) => {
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

  const viewPermissionKey =
    type === "sale" || type === "sale-return" || type === "estimate"
      ? "view_sale"
      : "view_purchase";

  const isPermissionViewSaleOrPurchase =
    useStaffPermissionCheck(viewPermissionKey);

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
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
          {party_details?.name
            ? party_details?.name
            : INVOICE_TYPE_TITLE_CASH[type]}
        </TableCell>
        <TableCell>
          <DateTooltip date={date} />
        </TableCell>
        {!isQuotation && (
          <TableCell>
            <Badge
              intent={
                getTransactionStatus(total_amount, used_amount) === "PAID"
                  ? "primarySoft"
                  : getTransactionStatus(total_amount, used_amount) === "UNPAID"
                    ? "errorSoft"
                    : "cyanSoft"
              }
            >
              {getTransactionStatus(total_amount, used_amount)}
            </Badge>
          </TableCell>
        )}
        <TableCell>{currencyFormatter(total_amount)}</TableCell>
        <TableCell>
          {isQuotation ? (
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
            className={isQuotation ? "w-[250px] pl-0" : ""}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gap-x-6 flex items-center justify-end w-fit">
              {isQuotation && isPermissionCreateSale && (
                <ButtonLink
                  size="2"
                  intent="ghost"
                  className="min-w-[10rem]"
                  iconStart={AutoRenewIcon}
                  href={`/quotations/convert-to-sale/${idx}`}
                  onClick={() => {
                    mixpanel.trackViewTransactionAction({
                      type,
                      convert: true,
                    });
                  }}
                >
                  Convert To Sale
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
                    title={"Preview " + INVOICE_TYPE_TITLE[type]}
                  />
                </Tooltip>
              )}
              <SalesTableActions idx={idx} type={type}>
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
            title={INVOICE_TYPE_TITLE[type] + " #" + invoiceNo}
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
  const targetRef = useRef(null);
  const dateFormatter = useDateFormatter();
  const { preferences, user } = useUserStore();
  const quantityFormatter = useQuantityFormatter();
  const currencyFormatter = useCurrencyPositionFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const { data: invoiceDetails, isLoading } = useTransactionDetail(idx);

  const { business, invoiceSettings, permissions } = useBusinessStore(
    useShallow((state) => ({
      business: state.business,
      invoiceSettings: state.settings.invoiceSettings,
      permissions: state.permissions,
    })),
  );

  const isQuotation = type === "estimate";

  const editPermissionKey =
    type === "sale" || type === "sale-return" || type === "estimate"
      ? "edit_sale"
      : "edit_purchase";

  const deletePermissionKey =
    type === "sale" || type === "sale-return" || type === "estimate"
      ? "delete_sale"
      : "delete_purchase";

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");

  const isPermissionEditSaleOrPurchase =
    useStaffPermissionCheck(editPermissionKey);

  const isPermissionDeleteSaleOrPurchase =
    useStaffPermissionCheck(deletePermissionKey);

  const isPermissionViewParty = useStaffPermissionCheck(
    `view_${invoiceDetails?.party_details?.party_type}`,
  );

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

  const totalCharges = additionalCharges?.reduce(
    (total, curr) => total + Number(curr.charge),
    0,
  );
  const roundOff = Number(invoiceDetails?.details.round_off);

  const totalAmount = Number(invoiceDetails?.total_amount);

  const receivedAmount = Number(invoiceDetails?.used_amount);

  const amountDue = totalAmount - receivedAmount;

  const contextValues = {
    permissions,
    preferences,
    business,
    invoiceSettings,
    dateFormatter,
    currencyPositionFormatter,
    numberToWordFormatter,
  };

  const printText =
    invoiceSettings?.defaultPrintType === "thermal" && !isQuotation
      ? "Print Receipt"
      : "Print PDF";

  const defaultInvoiceStyle = invoiceSettings?.defaultInvoiceStyle;

  const previewInvoiceStyle =
    invoiceSettings?.defaultPrintType === "thermal" && !isQuotation ? (
      <ThermalPreviewInvoicePdf
        user={user}
        invoiceSettings={invoiceSettings}
        invoiceDetails={invoiceDetails}
        accountDetail={accountDetail}
        isLoading={isLoading}
      />
    ) : defaultInvoiceStyle.style === "compact" ? (
      <CompactPreviewInvoicePdf
        isLoading={isLoading}
        user={user}
        invoiceSettings={invoiceSettings}
        invoiceDetails={invoiceDetails}
        accountDetail={accountDetail}
      />
    ) : (
      <StandardPreviewInvoicePdf
        user={user}
        invoiceSettings={invoiceSettings}
        invoiceDetails={invoiceDetails}
        accountDetail={accountDetail}
        isLoading={isLoading}
      />
    );

  const handlePrint = (url) => {
    if (url) {
      const iframe = targetRef.current;
      iframe.src = url;
      iframe.onload = () => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      };
    }
  };

  const showDiscountColumn = invoiceDetails?.items.some(
    (item) => Number(item.discount_amount) > 0,
  );
  const partyStatus = getPartyStatus(invoiceDetails?.party_details.balance);
  const balanceClassName = BALANCE_CLASSNAME_MAPPINGS[partyStatus];
  const balanceLabel = BALANCE_LABEL_MAPPINGS[partyStatus];
  const isPaymentCredit = Number(invoiceDetails?.used_amount) === 0;

  return (
    <>
      {isLoading ? (
        <SalesDialogSkeleton />
      ) : (
        <>
          <div className="pt-4">
            <DialogContentBorderedScrollableArea>
              <section className="py-6 space-y-6">
                <div className="flex justify-between">
                  <ul className="space-y-3">
                    <li className="flex">
                      <BodyMd className="text-default-secondary w-[90px]">
                        Party:
                      </BodyMd>
                      <BodyMd className="font-medium">
                        {capitalize(invoiceDetails?.party_details.name) ||
                          INVOICE_TYPE_TITLE_CASH[type]}
                      </BodyMd>
                    </li>

                    {invoiceDetails?.party_details.address && (
                      <li className="flex">
                        <BodyMd className="text-default-secondary w-[90px]">
                          Address:
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {invoiceDetails?.party_details.address}
                        </BodyMd>
                      </li>
                    )}

                    {invoiceDetails?.party_details.phone_number && (
                      <li className="flex">
                        <BodyMd className="text-default-secondary w-[90px]">
                          Phone No.
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {invoiceDetails?.party_details.phone_number}
                        </BodyMd>
                      </li>
                    )}

                    {invoiceDetails?.party_details.pan_number && (
                      <li className="flex">
                        <BodyMd className="text-default-secondary w-[90px]">
                          PAN No.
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
                            Balance:
                          </BodyMd>
                          <BodyMd
                            className={cn("font-medium", balanceClassName)}
                          >
                            {currencyFormatter(
                              Math.abs(invoiceDetails?.party_details.balance),
                            )}
                            &nbsp;
                          </BodyMd>
                          {`(${balanceLabel})`}
                        </li>
                      )}
                  </ul>
                  <ul className="space-y-3">
                    <li className="flex">
                      <BodyMd className="text-default-secondary w-[123px]">
                        {INVOICE_TYPE_NUMBER[invoiceDetails?.type]}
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
                        {INVOICE_TYPE_DATE[invoiceDetails?.type]}
                      </BodyMd>
                      <BodyMd className="font-medium">
                        {dateFormatter(new Date(invoiceDetails.date))}
                      </BodyMd>
                    </li>
                    {invoiceDetails.from_account_name && (
                      <li className="flex max-w-[25rem]">
                        <BodyMd className="text-default-secondary w-[123px] flex-shrink-0">
                          Payment Mode:
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {isPaymentCredit
                            ? "Credit"
                            : invoiceDetails.from_account_name}
                        </BodyMd>
                      </li>
                    )}
                    {invoiceDetails.due_date && (
                      <li className="flex">
                        <BodyMd className="text-default-secondary w-[123px]">
                          {isQuotation ? "Valid Upto" : "Due Date"}:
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
                          S.N
                        </TableHead>
                        <TableHead className="border-r border-soft">
                          Name
                        </TableHead>
                        <TableHead className="border-r border-soft">
                          Quantity
                        </TableHead>
                        <TableHead className="border-r border-soft">
                          Rate
                        </TableHead>
                        {showDiscountColumn && (
                          <TableHead className="border-r border-soft">
                            Discount
                          </TableHead>
                        )}
                        <TableHead>Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoiceDetails.items.map((item, index) => {
                        const normalAmount =
                          Number(item.quantity) * Number(item.rate);
                        const discountPercent = Number(item.discount_amount)
                          ? (Number(item.discount_amount) / normalAmount) * 100
                          : 0;
                        const itemTotal =
                          normalAmount - Number(item.discount_amount);
                        return (
                          <TableRow key={item.idx}>
                            <TableCell className="border-r border-soft">
                              {index + 1}
                            </TableCell>
                            <TableCell className="border-r border-soft">
                              {item.item_name}
                            </TableCell>
                            <TableCell className="border-r border-soft">
                              <p className="text-nowrap">
                                {quantityFormatter(item?.quantity ?? 0)}{" "}
                                {item?.secondary_unit
                                  ? item?.secondary_unit_title
                                  : item?.primary_unit_title}
                              </p>
                            </TableCell>
                            <TableCell className="border-r border-soft">
                              {currencyFormatter(item.rate)}
                            </TableCell>
                            {showDiscountColumn && (
                              <TableCell className="border-r border-soft max-w-[5rem]">
                                {currencyFormatter(item?.discount_amount)}{" "}
                                {"  "}
                                <span className="text-default-secondary text-12">{`(${Number(
                                  discountPercent.toFixed(2),
                                )}%)`}</span>
                              </TableCell>
                            )}
                            <TableCell>
                              {currencyFormatter(itemTotal)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                ) : (
                  <hr className="border border-border" />
                )}

                <div className="flex justify-between">
                  <div className="flex flex-col gap-6 max-w-[50%]">
                    {invoiceDetails?.note && (
                      <div>
                        <HeadingSm className="">Remarks</HeadingSm>
                        <BodyMd>{invoiceDetails?.note}</BodyMd>
                      </div>
                    )}
                    <div>
                      {invoiceDetails?.images.length > 0 && (
                        <HeadingSm className="mb-1">Images</HeadingSm>
                      )}
                      {/* <div className="flex gap-1">
                        {invoiceDetails?.images?.map(({ uuid, image }) => (
                          <figure
                            key={uuid}
                            className="relative w-16 h-16 rounded-1 overflow-hidden"
                          >
                            <a href={image} target="_blank">
                              <Image
                                alt={`image_${uuid + 1}`}
                                fill
                                className="object-cover"
                                src={image}
                              />
                            </a>
                          </figure>
                        ))}
                      </div> */}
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
                  </div>
                  <ul className="space-y-3 min-w-[20rem]">
                    {invoiceDetails.billing_total > 0 && (
                      <li className="flex justify-between">
                        <BodyMd className="text-default-secondary">
                          Sub Total:
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {currencyFormatter(invoiceDetails.billing_total)}
                        </BodyMd>
                      </li>
                    )}
                    {Number(invoiceDetails?.details.discount_amount) > 0 && (
                      <li className="flex justify-between">
                        <BodyMd className="text-default-secondary">
                          Discount ({Number(discountPercent.toFixed(2))}%):
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {currencyFormatter(discountAmount)}
                        </BodyMd>
                      </li>
                    )}
                    {invoiceDetails?.details.tax_percent !== null && (
                      <li className="flex justify-between">
                        <BodyMd className="text-default-secondary">
                          Tax ({Number(invoiceDetails?.details.tax_percent)}%):
                        </BodyMd>
                        <BodyMd className="font-medium">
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
                          Round Off {Number(roundOff) > 0 ? "(+)" : "(-)"}:
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {currencyFormatter(Math.abs(roundOff))}
                        </BodyMd>
                      </li>
                    )}
                    <li className="flex justify-between">
                      <BodyMd className="text-default-secondary">
                        Total Amount:
                      </BodyMd>
                      <BodyMd className="font-medium">
                        {currencyFormatter(
                          totalAmount > 0
                            ? totalAmount
                            : Number(invoiceDetails?.total_amount),
                        )}
                      </BodyMd>
                    </li>
                    {!isQuotation && (
                      <li className="flex justify-between">
                        <BodyMd className="text-default-secondary">
                          {INVOICE_TYPE_AMOUNT[invoiceDetails?.type]} Amount:
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {currencyFormatter(receivedAmount)}
                        </BodyMd>
                      </li>
                    )}
                    {amountDue > 0 && !isQuotation && (
                      <li className="flex justify-between border-t-[1px] border-b-[1px] py-2 border-border border-dotted">
                        <HeadingMd>Amount Due:</HeadingMd>
                        <HeadingMd>{currencyFormatter(amountDue)}</HeadingMd>
                      </li>
                    )}
                  </ul>
                </div>
              </section>
            </DialogContentBorderedScrollableArea>
          </div>
          <DialogFooterBordered
            className={
              isQuotation &&
              isPermissionCreateSale &&
              !isCurrentBusinessArchived()
                ? "justify-between"
                : "justify-end"
            }
          >
            {isQuotation &&
              isPermissionCreateSale &&
              !isCurrentBusinessArchived() && (
                <ButtonLink
                  size="2"
                  intent="ghost"
                  className="min-w-[10rem]"
                  iconStart={AutoRenewIcon}
                  href={`/quotations/convert-to-sale/${idx}`}
                  onClick={() => {
                    mixpanel.trackViewTransactionAction({
                      type,
                      convert: true,
                    });
                  }}
                >
                  Convert To Sale
                </ButtonLink>
              )}
            <div className="flex gap-2">
              {isPermissionDeleteSaleOrPurchase &&
                !isCurrentBusinessArchived() && (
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

              {isPermissionEditSaleOrPurchase &&
                !isCurrentBusinessArchived() && (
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
                    <TooltipContent title="Edit Invoice" />
                  </Tooltip>
                )}

              {invoiceSettings?.defaultPrintType === "thermal" &&
              !isQuotation ? (
                <ThermalPrinterButton
                  isLoading={isLoading}
                  business={business}
                  invoiceSettings={invoiceSettings}
                  invoiceDetails={invoiceDetails}
                />
              ) : (
                <BlobProvider
                  document={
                    <BridgeContextProvider value={contextValues}>
                      {previewInvoiceStyle}
                    </BridgeContextProvider>
                  }
                >
                  {({ url, loading, error }) => (
                    <button
                      className={cn(
                        buttonVariants({
                          size: 2,
                          intent: "outline",
                          disabled: isLoading || !!loading || !!error,
                          className: "cursor-pointer",
                        }),
                      )}
                      onClick={() => {
                        handlePrint(url);
                        mixpanel.trackViewTransactionAction({
                          type,
                          print: true,
                        });
                      }}
                    >
                      <span>
                        <PrintIcon />
                      </span>
                      {printText}
                    </button>
                  )}
                </BlobProvider>
              )}

              {invoiceSettings?.defaultPrintType !== "thermal" && (
                <PDFDownloadLink
                  document={
                    <BridgeContextProvider value={contextValues}>
                      {previewInvoiceStyle}
                    </BridgeContextProvider>
                  }
                  fileName={`${invoiceDetails?.party_details?.name || "Cash"} ${
                    INVOICE_TYPE_TITLE[invoiceDetails?.type]
                  }.pdf`}
                >
                  {({ loading, error }) => (
                    <button
                      onClick={() => {
                        mixpanel.trackViewTransactionAction({
                          type,
                          download: true,
                        });
                      }}
                      className={cn(
                        buttonVariants({
                          size: 2,
                          disabled: isLoading || !!loading || !!error,
                        }),
                      )}
                    >
                      <span>
                        <DownloadIcon />
                      </span>
                      Download PDF
                    </button>
                  )}
                </PDFDownloadLink>
              )}
              <iframe ref={targetRef} className="hidden" />
            </div>
          </DialogFooterBordered>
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
        <TooltipContent title="Delete Invoice" />
      </Tooltip>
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

const SalesDialogSkeleton = () => {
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
                <TableHead className="border-r border-soft">Name</TableHead>
                <TableHead className="border-r border-soft">Quantity</TableHead>
                <TableHead className="border-r border-soft">Rate</TableHead>
                <TableHead className="border-r border-soft">Discount</TableHead>
                <TableHead>Amount</TableHead>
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
