import { FormField, FormItem } from "@/components/ui/form";
import { ItemsComboBox } from "@/components/items-combo-box";
import { TableRow } from "@/components/ui/table";
import { TrashFillIcon, UnfoldIcon } from "@/components/icons";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AddNewItemDialog } from "../add-new-item-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/utils";
import { IconButton } from "@/components/ui/icon-button";
import { useEffect, useState } from "react";

const InvoiceTableRow = ({ control, settings, form, index, remove }) => {
  const [showItemDialog, setShowItemDialog] = useState(false);
  const [itemName, setItemName] = useState("");
  const [units, setUnits] = useState([]);
  const [currentUnitValue, onUnitChange] = useState(1);

  const quantity = form.getValues("invoiceItems")[index]?.quantity;

  const rate = form.getValues("invoiceItems")[index]?.rate;

  const taxPercent =
    form.getValues("invoiceItems")[index]?.taxPercent === "none"
      ? 0
      : form.getValues("invoiceItems")[index]?.taxPercent;

  useEffect(() => {
    const taxableAmount = quantity * rate;
    const taxAmount = (taxableAmount * Number(taxPercent)) / 100;
    const amount = taxableAmount + taxAmount;
    form.setValue(`invoiceItems.${index}.taxAmount`, taxAmount.toFixed(2));
    form.setValue(`invoiceItems.${index}.amount`, amount.toFixed(2));
  }, [quantity, rate, taxPercent, form, index]);
  
  return (
    <>
      <TableRow className="border-none">
        <FormField
          control={control}
          name={`invoiceItems.${index}.name`}
          render={({ field }) => (
            <FormItem>
              <ItemsComboBox
                isInvoiceInput={true}
                className="min-w-[30rem] relative"
                openAddnewItem={(name) => {
                  setShowItemDialog(true);
                  setItemName(name);
                }}
                fillBillingItem={(data) => {
                  form.setValue(`invoiceItems.${index}.quantity`, 1);
                  form.setValue(
                    `invoiceItems.${index}.rate`,
                    Number(data?.sales_price)
                  );

                  const units = [];
                  if (data?.primary_unit_title) {
                    units.push({ title: data?.primary_unit_title, value: 1 });
                  }
                  if (data?.secondary_unit_title) {
                    units.push({
                      title: data?.secondary_unit_title,
                      value: data?.conversion_rate,
                    });
                  }
                  setUnits(units);
                }}
                {...field}
              />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={`invoiceItems.${index}.quantity`}
          render={({ field }) => {
            return (
              <InvoiceInputCell
                value={field.value}
                units={units}
                currentUnitValue={currentUnitValue}
                onUnitChange={(e) => {
                  const salesPrice =
                    form.getValues("invoiceItems")[index].name.sales_price;
                  form.setValue(`invoiceItems.${index}.rate`, salesPrice / e);
                  onUnitChange(e);
                }}
                type="number"
                name="quantity"
                onChange={(event) => {
                  field.onChange(event.target.value);
                }}
              />
            );
          }}
        />
        <FormField
          control={control}
          name={`invoiceItems.${index}.rate`}
          render={({ field }) => {
            return (
              <InvoiceInputCell
                value={field.value}
                name="amount"
                type="number"
                onChange={(event) => {
                  field.onChange(event.target.value);
                }}
              />
            );
          }}
        />
        {settings?.itemWiseTax && (
          <FormField
            control={control}
            name={`invoiceItems.${index}.taxPercent`}
            render={({ field }) => {
              return (
                <InvoiceInputCell
                  className="flex border-l-0"
                  value={field.value}
                  name="tax"
                  type="number"
                  taxAmount={form.getValues("invoiceItems")[index]?.taxAmount}
                  onValueChange={(event) => {
                    field.onChange(event);
                    const totalAmount =
                      form.getValues("invoiceItems")[index]?.rate *
                      form.getValues("invoiceItems")[index]?.quantity;
                    const taxAmount =
                      event === "none"
                        ? 0
                        : totalAmount * (Number(event) / 100);
                    form.setValue(`invoiceItems.${index}.taxAmount`, taxAmount);
                  }}
                />
              );
            }}
          />
        )}
        <FormField
          control={control}
          name={`invoiceItems.${index}.amount`}
          render={({ field }) => {
            return (
              <InvoiceInputCell
                value={field.value}
                name="amount"
                lastCell={true}
                onChange={(event) => {
                  const rate =
                    Number(event.target.value) /
                    Number(form.getValues("invoiceItems")[index]?.quantity);
                  field.onChange(event.target.value);
                  form.setValue(`invoiceItems.${index}.rate`, rate.toFixed(2));
                }}
                onDeleteClick={() => remove(index)}
                type="number"
              />
            );
          }}
        />
      </TableRow>
      <AddNewItemDialog
        itemName={itemName}
        settings={settings}
        showItemDialog={showItemDialog}
        setShowItemDialog={setShowItemDialog}
      />
    </>
  );
};
const InvoiceInputCell = ({
  className,
  name,
  lastCell,
  onDeleteClick,
  units,
  currentUnitValue,
  onUnitChange,
  taxAmount,
  ...props
}) => {
  return (
    <td className={cn("relative p-0 h-12 border-soft border", className)}>
      {name === "amount" && (
        <span className="absolute text-default inset-y-0 left-3 flex items-center pointer-events-none">
          Rs.{" "}
        </span>
      )}
      {name === "tax" ? (
        <>
          <div className="relative">
            <div className="border-r border-soft h-full absolute px-1 flex items-center">
              <Select {...props}>
                <SelectTrigger
                  intent="ghost"
                  className="w-12 text-16 m-auto p-1"
                  endIcon={<PercentIcon />}
                >
                  <SelectValue>
                    {props.value === "none" ? "" : props.value}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {taxTypes.map(({ label, value }) => (
                    <SelectItemWithItemText key={value} value={value}>
                      {label}
                    </SelectItemWithItemText>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <span className="absolute text-default inset-y-0 left-[4rem] flex items-center pointer-events-none">
              Rs.{" "}
            </span>
            <input
              value={taxAmount}
              className={cn(
                "p-3 pl-[92px] w-full h-full ml-[1px] rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              )}
              readOnly
            />
          </div>
        </>
      ) : name == "quantity" ? (
        <div className="relative">
          <input
            className={cn(
              "p-3 w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
              name === "amount" && "px-10"
            )}
            {...props}
          />
          {units[0]?.title && (
            <Select
              value={currentUnitValue}
              onValueChange={(e) => {
                onUnitChange(Number(e));
              }}
            >
              <SelectTrigger
                intent="ghost"
                className="absolute right-1 bottom-1"
              >
                <SelectValue placeholder="Unit" />
              </SelectTrigger>
              <SelectContent>
                {units.map(({ title, value }) => (
                  <SelectItemWithItemText key={value} value={value}>
                    {title}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      ) : (
        <input
          className={cn(
            "p-3 w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
            name === "amount" && "px-10"
          )}
          {...props}
        />
      )}

      {name === "amount" && lastCell && (
        <span
          onClick={onDeleteClick}
          className="absolute inset-y-0 right-3 text-icon-error hover:text-icon-error flex items-center cursor-pointer"
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton intent="ghost" size="1" label="Remove Item">
                <TrashFillIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title="Remove Item" />
          </Tooltip>
        </span>
      )}
    </td>
  );
};
const taxTypes = [
  { label: "None", value: "none" },
  // { label: "Exempt", value: "exempt" },
  { label: "VAT 0%", value: "0" },
  { label: "VAT 13%", value: "13" },
];
function PercentIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="10"
      height="12"
      fill="none"
      viewBox="0 0 10 12"
    >
      <path
        fill="#211F26"
        d="M7.872.836h1.33L1.95 11.168H.62L7.872.836zM.158 3.468c0-1.358.896-2.422 2.016-2.422S4.19 2.11 4.19 3.468c0 1.344-.896 2.408-2.016 2.408S.158 4.812.158 3.468zm1.064 0c0 .826.364 1.344.952 1.344s.966-.518.966-1.344c0-.826-.378-1.358-.966-1.358s-.952.532-.952 1.358zm4.34 5.11c0-1.344.896-2.408 2.016-2.408s2.016 1.064 2.016 2.408C9.594 9.936 8.698 11 7.578 11S5.562 9.936 5.562 8.578zm1.064 0c0 .826.364 1.358.952 1.358s.966-.532.966-1.358c0-.826-.378-1.344-.966-1.344s-.952.518-.952 1.344z"
      ></path>
    </svg>
  );
}
export { InvoiceTableRow };
