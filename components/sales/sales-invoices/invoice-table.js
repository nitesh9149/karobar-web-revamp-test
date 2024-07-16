import { PlusIcon, TrashFillIcon } from "@/components/icons";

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
import { Fragment } from "react";
import { useInventorySettings } from "@/query-mutations/inventory-settings";
import { InvoiceTableRow } from "./invoice-table-row";
import { sub } from "date-fns";
import { formatNumber } from "@/utils";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useFeatureSetting } from "@/context/feature-setting";
import { useShallow } from "zustand/react/shallow";

function InvoiceTable({ control, form }) {
  const currencyFormatter = useCurrencyPositionFormatter();
  const { fields, append, remove, update } = useFieldArray({
    name: "invoiceItems",
    control: control,
  });

  const { inventorySettings, taxRate } = useFeatureSetting(
    useShallow((state) => ({
      inventorySettings: state.inventorySettings,
      taxRate: state.taxRate,
    }))
  );

  const subtotal = form
    .watch("invoiceItems")
    ?.reduce((total, curr) => total + Number(curr.amount), 0);
    
  const totalTaxAmount = form
    .watch("invoiceItems")
    ?.reduce((total, curr) => total + Number(curr.taxAmount), 0);
    
  return (
    <>
      <div className="border border-border rounded-4 overflow-hidden">
        <Table containerClassName="border-none rounded-b-none">
          <TableHeader>
            <TableRow>
              <TableHead className="border-r border-soft">Name</TableHead>
              <TableHead className="border-r border-soft">Quantity</TableHead>
              <TableHead className="border-r border-soft">Rate</TableHead>
              {inventorySettings?.itemWiseTax && (
                <TableHead className="border-r border-soft">Tax</TableHead>
              )}
              <TableHead>Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field, index) => (
              <InvoiceTableRow
                key={field.id}
                control={control}
                settings={inventorySettings}
                field={field}
                index={index}
                form={form}
                item={form.watch("invoiceItems")[index]}
                remove={remove}
                update={update}
              />
            ))}
            <TableRow className="border-none">
              <TableCell className="py-0">
                <Button
                  intent="plain"
                  iconStart={PlusIcon}
                  onClick={() =>
                    append({
                      name: "",
                      quantity: "",
                      rate: "",
                      taxPercent: "",
                      taxAmount: "",
                      amount: "",
                    })
                  }
                  className="!p-3"
                >
                  Add Billing Item
                </Button>
              </TableCell>
              {inventorySettings?.itemWiseTax ? (
                <Fragment>
                  <TableCell></TableCell>
                  <TableCell className="py-0 bg-secondary border-l border-soft">
                    <BodySm className="font-medium text-default">
                      Sub Total
                    </BodySm>
                  </TableCell>
                  <TableCell className="bg-secondary py-0">
                    <BodySm className="font-medium text-default">
                      {currencyFormatter(totalTaxAmount)}
                    </BodySm>
                  </TableCell>
                  <TableCell className="py-0 bg-secondary">
                    <BodySm className="font-medium text-default">
                      {currencyFormatter(subtotal)}
                    </BodySm>
                  </TableCell>
                </Fragment>
              ) : (
                <Fragment>
                  <TableCell className="py-0 bg-secondary border-l border-soft">
                    <BodySm className="font-medium">Sub Total</BodySm>
                  </TableCell>
                  <TableCell className="bg-secondary"></TableCell>
                  <TableCell className="py-0 bg-secondary">
                    <BodySm className="font-medium">
                      {currencyFormatter(subtotal)}
                    </BodySm>
                  </TableCell>
                </Fragment>
              )}
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </>
  );
}
export { InvoiceTable };
