import { useRouter } from "next/router";
import { useState } from "react";

import { EditIcon, FilledTrashIcon } from "@/components/icons";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { MultiUserEntriesSection } from "@/components/sales/multi-user-entries-section";
import { IconButton } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  BodyMd,
  BodySm,
  BodyXs,
  HeadingLg,
  HeadingSm,
} from "@/components/ui/typography";

import { IncomeExpenseFormSkeleton } from "@/features/income-expense/components/add-edit-income-expense-form";
import { DeleteIncomeExpenseItem } from "@/features/income-expense/components/income-expense-transactions";
import {
  BALANCE_CLASSNAME_MAPPINGS,
  PARTY_STATUS,
} from "@/features/parties/constants";
import { getPartyStatus } from "@/features/parties/utils";
import { useTransactionDetail } from "@/features/transaction/queries-mutations";

import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useDecimalPlaceFormatter } from "@/hooks/use-decimal-place-formatter";
import { useNumberFormatter } from "@/hooks/use-number-formatter";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { cn, isCurrentBusinessArchived } from "@/utils";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";

const COLUMN_DIVIDER_CLASSNAME =
  "[&>*:not(:last-child)]:border-r [&>*:not(:last-child)]:border-soft";
const SUBTOTAL_CLASSNAME = "bg-secondary";

const BALANCE_LABEL_MAPPINGS = {
  [PARTY_STATUS.give]: "toGive",
  [PARTY_STATUS.receive]: "toReceive",
  [PARTY_STATUS.settled]: "settled",
};

function ExpenseDetailDialog({ idx, open, onOpenChange }) {
  const router = useRouter();
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();
  const dateFormatter = useDateFormatter();
  const numberFormatter = useNumberFormatter();
  const decimalFormatter = useDecimalPlaceFormatter();
  const [deleteConfirmationDialogOpen, setDeleteConfirmationDialogOpen] =
    useState(false);

  const { data, isLoading } = useTransactionDetail(idx, {
    enabled: Boolean(idx) && open,
  });
  const expenseDetail = data as any;

  const taxRate = useBusinessStore((state: any) => state.settings?.taxRate);

  // an item's tax is shown by the name it was saved with; one saved with only
  // its percent shows as the first rate at that percent
  const getTaxLabel = (taxPercent, taxName?: string | null) => {
    if (taxName) return taxName;

    const option = (taxRate ?? []).find(
      (item) => Number(Object.keys(item)[0]) === Number(taxPercent),
    );

    return option
      ? option[Object.keys(option)[0]]
      : `${numberFormatter(decimalFormatter(Number(taxPercent)))}%`;
  };

  const isPermissionEditIncomeExpense = useStaffPermissionCheck(
    "edit_income_expense",
  );
  const isPermissionDeleteIncomeExpense = useStaffPermissionCheck(
    "delete_income_expense",
  );

  const breakdownItems =
    expenseDetail?.details?.meta?.income_expense_title_breakdown ?? [];

  const hasItems = breakdownItems.length > 0;

  const subtotal = breakdownItems.reduce(
    (total, item) =>
      total +
      Number(item?.amount ?? Number(item?.quantity) * Number(item?.rate)),
    0,
  );

  const { totalDiscountAmount, totalTaxAmount } = breakdownItems.reduce(
    (total, item) => ({
      totalDiscountAmount:
        total.totalDiscountAmount + Number(item?.discount_amount || 0),
      totalTaxAmount: total.totalTaxAmount + Number(item?.tax_amount || 0),
    }),
    { totalDiscountAmount: 0, totalTaxAmount: 0 },
  );
  // like the sales detail, the tax column only shows once an item is taxed
  const showTaxColumn = breakdownItems.some(
    (item) => Number(item?.tax_amount) > 0,
  );

  const detailsMeta = expenseDetail?.details?.meta;
  const metaDetails = detailsMeta?.details ?? {};

  const invoiceDiscountAmount =
    Number(
      metaDetails.discount_amount ?? expenseDetail?.details?.discount_amount,
    ) || 0;
  const invoiceDiscountPercent =
    invoiceDiscountAmount && subtotal > 0
      ? (invoiceDiscountAmount / subtotal) * 100
      : 0;

  const invoiceTaxPercent =
    metaDetails.tax_percent ?? expenseDetail?.details?.tax_percent ?? null;
  const invoiceTaxAmount =
    invoiceTaxPercent === null || invoiceTaxPercent === undefined
      ? 0
      : ((subtotal - invoiceDiscountAmount) * Number(invoiceTaxPercent)) / 100;

  const additionalCharges =
    metaDetails.additional_charges ?? detailsMeta?.additional_charges ?? [];

  const roundOff =
    Number(metaDetails.round_off ?? expenseDetail?.details?.round_off) || 0;

  const totalAmount = Number(expenseDetail?.total_amount) || 0;
  const paidAmount = Number(expenseDetail?.used_amount) || 0;
  const balanceDue = totalAmount - paidAmount;

  const hasParty = Boolean(expenseDetail?.party);
  const partyBalance = expenseDetail?.party_details?.balance;
  const partyStatus = getPartyStatus(Number(partyBalance));
  const quantityFormatter = useQuantityFormatter();

  const imagesForPreview =
    expenseDetail?.images?.map((image) => image.image) ?? [];

  const expenseNumber =
    expenseDetail?.manual_number || expenseDetail?.number || "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContentBordered
        hidden={deleteConfirmationDialogOpen}
        className="max-w-[1100px] pb-0 overflow-hidden"
        title={`${t("expense")} #${expenseNumber}`}
        headerClassName="-my-0 py-4 bg-tertiary"
      >
        {isLoading ? (
          <IncomeExpenseFormSkeleton />
        ) : (
          <>
            <DialogContentBorderedScrollableArea className="p-0 -my-0">
              <div className="p-6 space-y-6">
                <div className="flex items-start justify-between gap-8 lg:gap-20">
                  <ul className="grid flex-1 min-w-0 grid-cols-[auto_1fr] items-start gap-x-4 gap-y-3">
                    <DetailListItem label={t("category")}>
                      {expenseDetail?.category_name || TABLE_FALLBACK_TEXT}
                    </DetailListItem>
                    {hasParty && (
                      <>
                        <DetailListItem label={t("party")}>
                          {expenseDetail?.party_details?.name}
                        </DetailListItem>
                        {expenseDetail?.party_details?.phone_number && (
                          <DetailListItem label={t("phoneNo")}>
                            {expenseDetail?.party_details?.phone_number}
                          </DetailListItem>
                        )}
                        {partyBalance !== null &&
                          partyBalance !== undefined && (
                            <DetailListItem label={t("balance")}>
                              <span
                                className={cn(
                                  "font-medium",
                                  BALANCE_CLASSNAME_MAPPINGS[partyStatus],
                                )}
                              >
                                {currencyFormatter(
                                  Math.abs(Number(partyBalance)),
                                )}{" "}
                                ({t(BALANCE_LABEL_MAPPINGS[partyStatus])})
                              </span>
                            </DetailListItem>
                          )}
                      </>
                    )}
                  </ul>
                  <ul className="grid flex-shrink-0 grid-cols-[auto_1fr] items-start gap-x-4 gap-y-3">
                    <DetailListItem label={`${t("expenseNo")}.`}>
                      #{expenseNumber}
                    </DetailListItem>
                    <DetailListItem label={t("date")}>
                      {expenseDetail?.date &&
                        dateFormatter(expenseDetail?.date)}
                    </DetailListItem>
                    <DetailListItem label={t("paymentMode")}>
                      {expenseDetail?.from_account_name || TABLE_FALLBACK_TEXT}
                    </DetailListItem>
                  </ul>
                </div>

                {hasItems && (
                  <div className="overflow-hidden border border-border rounded-4">
                    <Table containerClassName="border-none rounded-b-none max-h-none">
                      <TableHeader>
                        <TableRow
                          className={cn(
                            "bg-tertiary hover:bg-tertiary ",
                            COLUMN_DIVIDER_CLASSNAME,
                          )}
                        >
                          <TableHead className="w-[56px] text-center">
                            {t("sn")}
                          </TableHead>
                          <TableHead className="w-auto">{t("name")}</TableHead>
                          <TableHead className="w-[80px] text-center">
                            {t("quantity")}
                          </TableHead>
                          <TableHead className="w-[120px] text-right">
                            {t("rate")}
                          </TableHead>
                          <TableHead className="w-[120px] text-right">
                            {t("discount")}
                          </TableHead>
                          {showTaxColumn && (
                            <TableHead className="w-[120px] text-right">
                              {t("tax")}
                            </TableHead>
                          )}
                          <TableHead className="w-[130px] text-right">
                            {t("amount")}
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {breakdownItems.map((item, index) => (
                          <TableRow
                            key={index}
                            className={cn(
                              "hover:bg-transparent",
                              COLUMN_DIVIDER_CLASSNAME,
                            )}
                          >
                            <TableCell className="min-w-0 text-center text-default-secondary">
                              {numberFormatter(index + 1)}
                            </TableCell>
                            <TableCell className="min-w-[160px] break-words whitespace-normal">
                              {item?.name}
                            </TableCell>
                            <TableCell className="min-w-0 text-center">
                              {quantityFormatter(item?.quantity)}
                            </TableCell>
                            <TableCell className="min-w-0 text-right">
                              {currencyFormatter(Number(item?.rate))}
                            </TableCell>
                            <TableCell className="min-w-0 text-right">
                              {Number(item?.discount_amount) ? (
                                <span className="inline-flex flex-col">
                                  {currencyFormatter(
                                    Number(item?.discount_amount),
                                  )}
                                  {Number(item?.discount_percent) > 0 && (
                                    <BodyXs>
                                      (
                                      {numberFormatter(
                                        decimalFormatter(
                                          Number(item?.discount_percent),
                                        ),
                                      )}
                                      %)
                                    </BodyXs>
                                  )}
                                </span>
                              ) : (
                                <span className="text-default-secondary">
                                  {TABLE_FALLBACK_TEXT}
                                </span>
                              )}
                            </TableCell>
                            {showTaxColumn && (
                              <TableCell className="min-w-0 text-right">
                                {Number(item?.tax_amount) ? (
                                  <span className="inline-flex flex-col">
                                    {currencyFormatter(
                                      Number(item?.tax_amount),
                                    )}
                                    {item?.tax_percent !== null &&
                                      item?.tax_percent !== undefined && (
                                        // a long rate name truncates, in full
                                        // on hover
                                        <BodyXs className="max-w-40 truncate">
                                          <span
                                            title={getTaxLabel(
                                              item?.tax_percent,
                                              item?.tax_code,
                                            )}
                                          >
                                            (
                                            {getTaxLabel(
                                              item?.tax_percent,
                                              item?.tax_code,
                                            )}
                                            )
                                          </span>
                                        </BodyXs>
                                      )}
                                  </span>
                                ) : (
                                  <span className="text-default-secondary">
                                    {TABLE_FALLBACK_TEXT}
                                  </span>
                                )}
                              </TableCell>
                            )}
                            <TableCell className="min-w-0 font-medium text-right">
                              {currencyFormatter(
                                Number(
                                  item?.amount ??
                                    Number(item?.quantity) * Number(item?.rate),
                                ),
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow
                          className={cn(
                            "hover:bg-transparent border-soft",
                            COLUMN_DIVIDER_CLASSNAME,
                          )}
                        >
                          <TableCell className={cn("min-w-0 py-3")} />
                          <TableCell
                            colSpan={3}
                            className={cn("min-w-0 py-3", SUBTOTAL_CLASSNAME)}
                          >
                            <BodySm className="font-medium text-default">
                              {t("subTotal")}
                            </BodySm>
                          </TableCell>
                          <TableCell
                            className={cn(
                              "min-w-0 py-3 text-right",
                              SUBTOTAL_CLASSNAME,
                            )}
                          >
                            <BodySm className="font-medium text-default">
                              {totalDiscountAmount > 0 &&
                                currencyFormatter(totalDiscountAmount)}
                            </BodySm>
                          </TableCell>
                          {showTaxColumn && (
                            <TableCell
                              className={cn(
                                "min-w-0 py-3 text-right",
                                SUBTOTAL_CLASSNAME,
                              )}
                            >
                              <BodySm className="font-medium text-default">
                                {currencyFormatter(totalTaxAmount)}
                              </BodySm>
                            </TableCell>
                          )}
                          <TableCell
                            className={cn(
                              "min-w-0 py-3 text-right",
                              SUBTOTAL_CLASSNAME,
                            )}
                          >
                            <BodySm className="font-medium text-default">
                              {currencyFormatter(subtotal)}
                            </BodySm>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                )}

                <div className="flex flex-wrap justify-between gap-6">
                  <div className="flex flex-col min-w-0 gap-6 max-w-full sm:max-w-[400px]">
                    {expenseDetail?.note && (
                      <div className="space-y-1">
                        <BodySm className="font-semibold text-default">
                          {t("remarks")}
                        </BodySm>
                        <BodyMd className="break-words whitespace-pre-wrap text-default">
                          {expenseDetail?.note}
                        </BodyMd>
                      </div>
                    )}
                    {imagesForPreview.length > 0 && (
                      <div className="space-y-1">
                        <BodySm className="font-semibold text-default">
                          {t("images")}
                        </BodySm>
                        <ImageGridWithPreviews
                          images={imagesForPreview}
                          className=""
                          imageClassName="w-12 h-12 rounded-2"
                          onOpen={undefined}
                          onClose={undefined}
                        />
                      </div>
                    )}
                    <MultiUserEntriesSection
                      userActions={expenseDetail?.user_actions}
                    />
                  </div>
                  <ul className="w-full sm:w-[320px] flex flex-col gap-3">
                    {hasItems && (
                      <li className="flex justify-between gap-4">
                        <BodyMd className="text-default-secondary">
                          {t("subTotal")}:
                        </BodyMd>
                        <BodyMd className="font-medium">
                          {currencyFormatter(subtotal)}
                        </BodyMd>
                      </li>
                    )}

                    <span className="h-px border-t border-dashed border-border"></span>

                    {invoiceDiscountAmount > 0 && (
                      <li className="flex justify-between gap-4">
                        <BodyMd className="text-default-secondary">
                          {t("discount")} (
                          {numberFormatter(
                            decimalFormatter(
                              Number(invoiceDiscountPercent.toFixed(2)),
                            ),
                          )}
                          %):
                        </BodyMd>
                        <BodyMd className="font-medium text-default">
                          {currencyFormatter(invoiceDiscountAmount)}
                        </BodyMd>
                      </li>
                    )}
                    {invoiceTaxPercent !== null &&
                      invoiceTaxPercent !== undefined && (
                        <li className="flex justify-between gap-4">
                          <BodyMd className="text-default-secondary">
                            {t("tax")} (
                            {numberFormatter(Number(invoiceTaxPercent))}
                            %):
                          </BodyMd>
                          <BodyMd className="font-medium text-default">
                            {currencyFormatter(invoiceTaxAmount)}
                          </BodyMd>
                        </li>
                      )}
                    {additionalCharges.map((charge, index) => (
                      <li
                        key={index}
                        className="flex items-start justify-between gap-4"
                      >
                        <BodyMd className="break-words max-w-[20rem] text-default-secondary">
                          {charge?.title}
                        </BodyMd>
                        <BodyMd className="flex-shrink-0 font-medium text-default">
                          {currencyFormatter(Number(charge?.charge) || 0)}
                        </BodyMd>
                      </li>
                    ))}
                    {Math.abs(roundOff) > 0 && (
                      <li className="flex justify-between gap-4">
                        <BodyMd className="text-default-secondary">
                          {t("roundOff")} {roundOff > 0 ? "(+)" : "(-)"}:
                        </BodyMd>
                        <BodyMd className="font-medium text-default">
                          {currencyFormatter(Math.abs(roundOff))}
                        </BodyMd>
                      </li>
                    )}
                    <li className="flex items-center justify-between gap-4">
                      <HeadingLg>{t("totalAmount")}:</HeadingLg>
                      <HeadingLg>{currencyFormatter(totalAmount)}</HeadingLg>
                    </li>
                    {hasParty && (
                      <>
                        <li className="flex justify-between gap-4">
                          <BodyMd className="text-default-secondary">
                            {t("paidAmount")}:
                          </BodyMd>
                          <BodyMd className="font-medium text-default">
                            {currencyFormatter(paidAmount)}
                          </BodyMd>
                        </li>
                        {balanceDue > 0 && (
                          <li className="flex justify-between gap-4">
                            <BodyMd className="text-default-secondary">
                              {t("balanceDue")}:
                            </BodyMd>
                            <BodyMd className="font-medium text-default">
                              {currencyFormatter(balanceDue)}
                            </BodyMd>
                          </li>
                        )}
                      </>
                    )}
                  </ul>
                </div>
              </div>
            </DialogContentBorderedScrollableArea>
            {!isCurrentBusinessArchived() && (
              <DialogFooterBordered className="py-4 mt-0 bg-tertiary">
                <div className="flex items-center gap-2 ml-auto ">
                  {isPermissionDeleteIncomeExpense && (
                    <AlertDialog
                      open={deleteConfirmationDialogOpen}
                      onOpenChange={setDeleteConfirmationDialogOpen}
                    >
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <AlertDialogTrigger asChild>
                            <IconButton
                              intent="neutralOutline"
                              label="Delete Expense"
                            >
                              <FilledTrashIcon />
                            </IconButton>
                          </AlertDialogTrigger>
                        </TooltipTrigger>
                        <TooltipContent
                          title={t("deleteFill", { text: t("expense") })}
                        />
                      </Tooltip>
                      <DeleteIncomeExpenseItem
                        type="expense"
                        expenseIdx={idx}
                        afterSuccess={() => onOpenChange(false)}
                      />
                    </AlertDialog>
                  )}
                  {isPermissionEditIncomeExpense && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <IconButton
                          autoFocus
                          intent="neutralOutline"
                          label="Edit Expense"
                          onClick={() => router.push(`/expense/${idx}`)}
                        >
                          <EditIcon />
                        </IconButton>
                      </TooltipTrigger>
                      <TooltipContent
                        title={t("editFill", { text: t("expense") })}
                      />
                    </Tooltip>
                  )}
                </div>
              </DialogFooterBordered>
            )}
          </>
        )}
      </DialogContentBordered>
    </Dialog>
  );
}

function DetailListItem({ label, children }) {
  return (
    <li className="contents">
      <BodySm className="leading-[22px] whitespace-nowrap">{label}:</BodySm>
      <BodySm className="min-w-0 font-medium leading-[22px] break-words text-default">
        {children}
      </BodySm>
    </li>
  );
}

export { ExpenseDetailDialog };
