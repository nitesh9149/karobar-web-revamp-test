import { PlusIcon, RedCrossIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { IncreaseOrDecreaseNumberInput } from "@/features/quick-pos/components/increase-decrease-number-input";
import { Fragment, useState } from "react";
import { useController, useFieldArray, useFormContext } from "react-hook-form";
import { SelectItemsBarcodeDialog } from "./select-items-barcode-dialog";

const BarcodeItemsTable = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { fields, remove, append, update } = useFieldArray({
    name: "items",
  });

  const handleAddItems = (selectedItems: any[]) => {
    // Get IDs of selected items
    const selectedItemIds = selectedItems.map((item) => item.id);

    // Remove items that were unselected (exist in fields but not in selectedItems)
    const itemsToRemove: number[] = [];
    fields.forEach((field: any, index) => {
      const fieldItemId = field.itemId || field.id;
      if (!selectedItemIds.includes(fieldItemId)) {
        itemsToRemove.push(index);
      }
    });

    // Remove in reverse order to maintain correct indices
    itemsToRemove.reverse().forEach((index) => remove(index));

    // Add or update selected items
    selectedItems.forEach((item) => {
      const existingIndex = fields.findIndex(
        (f: any) => (f.itemId || f.id) === item.id,
      );
      if (existingIndex !== -1) {
        // Update existing item quantity
        update(existingIndex, { ...item, itemId: item.id });
      } else {
        // Add new item with itemId for tracking
        append({ ...item, itemId: item.id });
      }
    });
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>S.N</TableHead>
          <TableHead>Item</TableHead>
          <TableHead>Barcode</TableHead>
          <TableHead action>Qty</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {fields.map((field, index) => (
          <BarcodeItemsTableRow
            key={field.id}
            index={index}
            field={field}
            onRemove={() => remove(index)}
          />
        ))}
        <TableRow className="hover:bg-background">
          <Fragment>
            <TableCell colSpan={4} className="py-0 h-12">
              <SelectItemsBarcodeDialog
                isDialogOpen={isDialogOpen}
                setIsDialogOpen={setIsDialogOpen}
                onSubmit={handleAddItems}
                existingItems={fields.map((f: any) => ({
                  ...f,
                  id: f.itemId || f.id,
                }))}
              >
                <Button
                  intent="plain"
                  iconStart={PlusIcon}
                  className="px-0 py-1 my-2"
                  type="button"
                >
                  Select Item to Generate Barcode
                </Button>
              </SelectItemsBarcodeDialog>
            </TableCell>
          </Fragment>
        </TableRow>
      </TableBody>
    </Table>
  );
};

const BarcodeItemsTableRow = ({
  index,
  field,
  onRemove,
}: {
  index: number;
  field: any;
  onRemove: () => void;
}) => {
  const { control } = useFormContext();
  const { field: quantityField } = useController({
    name: `items.${index}.quantity`,
    control,
    defaultValue: field.quantity || 1,
  });

  return (
    <TableRow>
      <TableCell>{index + 1}</TableCell>
      <TableCell>{field.name}</TableCell>
      <TableCell>{field.barcode}</TableCell>
      <TableCell
        className="flex items-center justify-between gap-4 pr-4"
        action
      >
        <IncreaseOrDecreaseNumberInput
          count={quantityField.value}
          setCount={quantityField.onChange}
        />
        <IconButton intent="ghost" aria-label="Remove Item" onClick={onRemove}>
          <RedCrossIcon />
        </IconButton>
      </TableCell>
    </TableRow>
  );
};
export { BarcodeItemsTable };
