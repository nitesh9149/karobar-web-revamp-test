import { PlusIcon, ScanCodeIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodySm } from "@/components/ui/typography";
import { useFieldArray } from "react-hook-form";
import type { UseFormReturn } from "react-hook-form";
import { Fragment, useEffect, useState } from "react";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { InvoiceTableRow } from "./invoice-table-row";
import { useTranslation } from "@/lib/next-i18next";
import ScanBarcodeDialog from "./scan-barcode-dialog";
import {
  BILLING_RATE_TYPE,
  canBillingRowCarryItemTax,
  createEmptyBillingItem,
  NO_ITEM_TAX,
} from "./invoice-form-utils";
import {
  getBillingItemPriceBreakdown,
  hasSubtotalBreakdown,
  SubtotalPriceBreakdownHoverCard,
  sumPriceBreakdowns,
} from "./price-breakdown-hover-card";

interface InvoiceTableProps {
  form: UseFormReturn<any>;
  inventorySettings?: any;
  // the saved idx of the rows a transaction being edited was saved with item
  // tax on, which keep their tax with item-wise tax off
  savedTaxedItemIdxs?: string[];
  transactionSettings?: any;
  clearAdditionalDetails: () => void;
  transactionDetail?: any;
  stockAddBackByItem?: Record<string, number>;
  taxRate?: any;
  editMode?: boolean;
  type?: string;
  setIsDiscountAmountFocused?: (value: any) => void;
  charges?: any;
  deletedItems?: any;
  setDeletedItems?: any;
}

function InvoiceTable({
  form,
  inventorySettings,
  savedTaxedItemIdxs = [],
  transactionSettings,
  clearAdditionalDetails,
  transactionDetail,
  stockAddBackByItem,
  taxRate,
  editMode,
  type,
  setIsDiscountAmountFocused,
  charges,
  deletedItems,
  setDeletedItems,
}: InvoiceTableProps) {
  const { t } = useTranslation();
  const [isInitialCalculation, setIsInitialCalculation] = useState(false);
  const currencyFormatter = useCurrencyPositionFormatter();

  const enableBarcodeScan = inventorySettings?.enableBarcodeScan ?? false;

  const { fields, append, remove, update } = useFieldArray({
    name: "invoiceItems",
    control: form.control,
  });

  const invoiceItems = form.watch("invoiceItems");
  const roundOffValue = form.watch("roundOff");

  const itemWiseTax = !!inventorySettings?.itemWiseTax;
  const canRowCarryItemTax = (row) =>
    canBillingRowCarryItemTax(row, itemWiseTax, savedTaxedItemIdxs);
  // with item-wise tax off the tax column stays only while a row saved with
  // item tax is still on the transaction being edited
  const showTaxColumn =
    itemWiseTax || !!invoiceItems?.some((row) => canRowCarryItemTax(row));

  const { setValue, getValues } = form;

  const { subtotal, totalTaxAmount, totalDiscountAmount } =
    invoiceItems?.reduce(
      (total, curr) => ({
        subtotal: total.subtotal + Number(curr.amount),
        totalTaxAmount: total.totalTaxAmount + (Number(curr.taxAmount) || 0),
        totalDiscountAmount:
          total.totalDiscountAmount + Number(curr.discountAmount),
      }),
      {
        subtotal: 0,
        totalTaxAmount: 0,
        totalDiscountAmount: 0,
      },
    );

  // the subtotal's breakdown is every row's breakdown added up, each row read
  // the way it is billed (an untaxed row has no pricing mode, like the row);
  // it is offered once a discount or a tax makes the subtotal differ from
  // the items' worth
  const summedBreakdown =
    subtotal > 0
      ? sumPriceBreakdowns(
          (invoiceItems ?? []).map((item) =>
            getBillingItemPriceBreakdown({
              rate: item?.rate,
              quantity: item?.quantity,
              discountAmount: item?.discountAmount,
              taxPercent: canRowCarryItemTax(item)
                ? item?.taxPercent
                : NO_ITEM_TAX,
              rateType:
                canRowCarryItemTax(item) && item?.taxPercent !== NO_ITEM_TAX
                  ? (item?.rateType ?? BILLING_RATE_TYPE.without)
                  : BILLING_RATE_TYPE.without,
              taxAmount: item?.taxAmount,
              amount: item?.amount,
            }),
          ),
        )
      : null;
  const subtotalBreakdown =
    summedBreakdown && hasSubtotalBreakdown(summedBreakdown)
      ? summedBreakdown
      : null;

  useEffect(() => {
    if (invoiceItems.length && !subtotal && isInitialCalculation) {
      const discountPercent = getValues("discount").discountPercent;
      const { taxPercent, taxName } = getValues("tax");
      setValue("totalAmount", "");
      setValue("discount", {
        discountPercent: discountPercent,
        discountAmount: "",
      });
      setValue("tax", {
        taxPercent: taxPercent,
        // which of the rates at that percent was picked
        taxName,
        taxAmount: "",
      });
    }
    setIsInitialCalculation(true);
  }, [
    subtotal,
    setValue,
    getValues,
    invoiceItems,
    isInitialCalculation,
    charges,
    roundOffValue,
  ]);

  return (
    <>
      <div className="border border-border rounded-4 overflow-hidden">
        <Table containerClassName="border-none rounded-b-none max-h-none">
          <TableHeader>
            <TableRow>
              <TableHead className="border-r border-border text-center w-4">
                {t("sn")}
              </TableHead>
              <TableHead className="border-r border-border">
                {t("name")}
              </TableHead>
              <TableHead className="border-r border-border">
                {t("quantity")}
              </TableHead>
              <TableHead className="border-r border-border">
                {t("rate")}
              </TableHead>
              <TableHead className="border-r border-border">
                {t("discount")}
              </TableHead>
              {showTaxColumn && (
                <TableHead className="border-r border-border">
                  {t("tax")}
                </TableHead>
              )}
              <TableHead>{t("amount")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field, index) => (
              <InvoiceTableRow
                key={field.id}
                editMode={editMode}
                settings={inventorySettings}
                showTaxColumn={showTaxColumn}
                canCarryItemTax={canRowCarryItemTax(invoiceItems?.[index])}
                transactionSettings={transactionSettings}
                taxRate={taxRate}
                itemField={field}
                totalFields={fields.length}
                append={append}
                index={index}
                form={form}
                clearAdditionalDetails={clearAdditionalDetails}
                remove={remove}
                update={update}
                transactionItem={transactionDetail?.items?.[index]}
                transactionItems={transactionDetail?.items}
                stockAddBackByItem={stockAddBackByItem}
                type={type}
                setIsTotalDiscountFocused={setIsDiscountAmountFocused}
                deletedItems={deletedItems}
                setDeletedItems={setDeletedItems}
              />
            ))}
            <TableRow className="border-none">
              <Fragment>
                <TableCell colSpan={2} className="py-0 h-12">
                  <div className="flex gap-4 items-center">
                    <Button
                      intent="plain"
                      iconStart={PlusIcon}
                      onClick={() => append(createEmptyBillingItem())}
                      className="px-0 py-1 my-2 top-0"
                    >
                      {t("addBillingItem")}
                    </Button>
                    {enableBarcodeScan && (
                      <>
                        <span className="border-l border-border h-7 w-[1px]"></span>
                        <ScanBarcodeDialog
                          invoiceForm={form}
                          type={type}
                          appendInvoiceItem={append}
                          removeInvoiceItem={remove}
                          editMode={editMode}
                        >
                          <Button
                            iconStart={ScanCodeIcon}
                            intent="plain"
                            className="px-0 py-1 my-2 top-0"
                          >
                            {t("scanCode")}
                          </Button>
                        </ScanBarcodeDialog>
                      </>
                    )}
                  </div>
                </TableCell>
                <TableCell></TableCell>
                <TableCell className="py-0 bg-secondary border-l border-border">
                  <div className="flex items-center gap-1">
                    <BodySm className="font-medium text-default">
                      {t("subTotal")}
                    </BodySm>
                    {subtotalBreakdown && (
                      <SubtotalPriceBreakdownHoverCard
                        breakdown={subtotalBreakdown}
                      />
                    )}
                  </div>
                </TableCell>
                <TableCell className="bg-secondary py-0">
                  <BodySm className="font-medium text-default">
                    {totalDiscountAmount > 0 &&
                      currencyFormatter(totalDiscountAmount)}
                  </BodySm>
                </TableCell>
                {showTaxColumn && (
                  <TableCell className="bg-secondary py-0">
                    <BodySm className="font-medium text-default">
                      {totalTaxAmount > 0 && currencyFormatter(totalTaxAmount)}
                    </BodySm>
                  </TableCell>
                )}
                <TableCell className="py-0 bg-secondary">
                  <BodySm className="font-medium text-default">
                    {subtotal > 0 && currencyFormatter(subtotal)}
                  </BodySm>
                </TableCell>
              </Fragment>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </>
  );
}
export { InvoiceTable };
