import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { IncreaseOrDecreaseNumberInput } from "@/features/quick-pos/components/increase-decrease-number-input";
import { useState } from "react";
import { DialogClose, DialogFooterBordered } from "@/components/ui/dialog";
import { useTranslation } from "@/lib/next-i18next";

interface Item {
  id: number;
  name: string;
  barcode: string;
  mrp: number;
  price: number;
}

interface SelectedItem extends Item {
  quantity: number;
}

interface SelectItemsTableProps {
  onSubmit?: (selectedItems: SelectedItem[]) => void;
  setIsDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  existingItems?: any[];
}

function SelectItemsTable({
  onSubmit,
  setIsDialogOpen,
  existingItems = [],
}: SelectItemsTableProps) {
  // Initialize selectedItems with existingItems
  const [selectedItems, setSelectedItems] = useState<
    Record<number, SelectedItem>
  >(() => {
    const initial: Record<number, SelectedItem> = {};
    existingItems.forEach((item) => {
      initial[item.id] = {
        id: item.id,
        name: item.name,
        barcode: item.barcode,
        quantity: item.quantity || 1,
        mrp: item.mrp,
        price: item.price,
      };
    });
    return initial;
  });

  const { t } = useTranslation();

  const handleCheckboxChange = (item: Item, checked: boolean) => {
    setSelectedItems((prev) => {
      if (checked) {
        return {
          ...prev,
          [item.id]: {
            id: item.id,
            name: item.name,
            barcode: item.barcode,
            mrp: item.mrp,
            price: item.price,
            quantity: prev[item.id]?.quantity || 1,
          },
        };
      } else {
        const newItems = { ...prev };
        delete newItems[item.id];
        return newItems;
      }
    });
  };

  const handleQuantityChange = (itemId: number, quantity: number) => {
    setSelectedItems((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        quantity,
      },
    }));
  };

  const handleSubmit = () => {
    const items = Object.values(selectedItems)
      .filter((item) => item.quantity > 0)
      .map(({ id, name, barcode, quantity, mrp, price }) => ({
        id,
        name,
        barcode,
        quantity,
        mrp,
        price,
      }));
    onSubmit?.(items);
    setIsDialogOpen(false);
  };

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8"></TableHead>
            <TableHead className="span">Item</TableHead>
            <TableHead>Barcode</TableHead>
            <TableHead action>Quantity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {itemsList.map((item) => (
            <SelectItemsTableRow
              key={item.id}
              item={item}
              selectedItem={selectedItems[item.id]}
              onCheckboxChange={handleCheckboxChange}
              onQuantityChange={handleQuantityChange}
            />
          ))}
        </TableBody>
      </Table>
      <DialogFooterBordered>
        <DialogClose asChild>
          <Button intent="outline">{t("cancel")}</Button>
        </DialogClose>
        <Button
          disabled={Object.keys(selectedItems).length === 0}
          onClick={handleSubmit}
        >
          Add Items
        </Button>
      </DialogFooterBordered>
    </>
  );
}

interface SelectItemsTableRowProps {
  item: Item;
  selectedItem?: SelectedItem;
  onCheckboxChange: (item: Item, checked: boolean) => void;
  onQuantityChange: (itemId: number, quantity: number) => void;
}

const SelectItemsTableRow = ({
  item,
  selectedItem,
  onCheckboxChange,
  onQuantityChange,
}: SelectItemsTableRowProps) => {
  const isSelected = !!selectedItem;
  const quantity = selectedItem?.quantity || 0;

  const handleAdd = () => {
    onCheckboxChange(item, true);
  };

  const handleQuantityUpdate = (
    updater: number | ((prev: number) => number),
  ) => {
    const newQuantity =
      typeof updater === "function" ? updater(quantity) : updater;

    if (newQuantity === 0) {
      onCheckboxChange(item, false);
    } else {
      onQuantityChange(item.id, newQuantity);
    }
  };

  return (
    <TableRow
      className="cursor-pointer"
      onClick={() => onCheckboxChange(item, !isSelected)}
    >
      <TableCell colSpan={2}>
        <div className="flex items-center gap-4 font-normal cursor-pointer">
          <Checkbox
            checked={isSelected}
            onCheckedChange={(checked) =>
              onCheckboxChange(item, checked as boolean)
            }
            onClick={(e) => e.stopPropagation()}
          />
          {item.name}
        </div>
      </TableCell>
      <TableCell>{item.barcode}</TableCell>
      <TableCell onClick={(e) => e.stopPropagation()}>
        {!isSelected && (
          <Button
            onClick={handleAdd}
            className="w-[110px]"
            size="2"
            intent="neutralAccent"
          >
            Add
          </Button>
        )}
        {isSelected && (
          <IncreaseOrDecreaseNumberInput
            count={quantity}
            setCount={handleQuantityUpdate}
          />
        )}
      </TableCell>
    </TableRow>
  );
};

const itemsList = [
  {
    id: 1,
    name: "Milk Testing Machine Hatey/Manual 12 Test",
    barcode: "123456789012",
    mrp: 500,
    price: 450,
  },
  {
    id: 2,
    name: "Sample Item 2",
    barcode: "987654321098",
    mrp: 150,
    price: 135,
  },
  {
    id: 3,
    name: "Sample Item 3",
    barcode: "456789012345",
    mrp: 200,
    price: 180,
  },
  {
    id: 4,
    name: "Sample Item 4",
    barcode: "789012345678",
    mrp: 300,
    price: 270,
  },
  {
    id: 5,
    name: "Sample Item 5",
    barcode: "012345678901",
    mrp: 250,
    price: 225,
  },
  {
    id: 6,
    name: "Sample Item 6",
    barcode: "234567890123",
    mrp: 400,
    price: 360,
  },
  {
    id: 7,
    name: "Sample Item 7",
    barcode: "345678901234",
    mrp: 350,
    price: 315,
  },
  {
    id: 8,
    name: "Sample Item 8",
    barcode: "567890123456",
    mrp: 180,
    price: 162,
  },
  {
    id: 9,
    name: "Sample Item 9",
    barcode: "678901234567",
    mrp: 220,
    price: 198,
  },
  {
    id: 10,
    name: "Sample Item 10",
    barcode: "890123456789",
    mrp: 280,
    price: 252,
  },
  {
    id: 11,
    name: "Sample Item 11",
    barcode: "901234567890",
    mrp: 320,
    price: 288,
  },
  {
    id: 12,
    name: "Sample Item 12",
    barcode: "112233445566",
    mrp: 450,
    price: 405,
  },
  {
    id: 13,
    name: "Sample Item 13",
    barcode: "223344556677",
    mrp: 380,
    price: 342,
  },
  {
    id: 14,
    name: "Sample Item 14",
    barcode: "334455667788",
    mrp: 290,
    price: 261,
  },
  {
    id: 15,
    name: "Sample Item 15",
    barcode: "445566778899",
    mrp: 330,
    price: 297,
  },
  {
    id: 16,
    name: "Sample Item 16",
    barcode: "556677889900",
    mrp: 420,
    price: 378,
  },
  {
    id: 17,
    name: "Sample Item 17",
    barcode: "667788990011",
    mrp: 360,
    price: 324,
  },
  {
    id: 18,
    name: "Sample Item 18",
    barcode: "778899001122",
    mrp: 270,
    price: 243,
  },
  {
    id: 19,
    name: "Sample Item 19",
    barcode: "889900112233",
    mrp: 310,
    price: 279,
  },
  {
    id: 20,
    name: "Sample Item 20",
    barcode: "990011223344",
    mrp: 480,
    price: 432,
  },
  {
    id: 21,
    name: "Sample Item 21",
    barcode: "101112131415",
    mrp: 390,
    price: 351,
  },
  {
    id: 22,
    name: "Sample Item 22",
    barcode: "212223242526",
    mrp: 260,
    price: 234,
  },
  {
    id: 23,
    name: "Sample Item 23",
    barcode: "313233343536",
    mrp: 340,
    price: 306,
  },
  {
    id: 24,
    name: "Sample Item 24",
    barcode: "414243444546",
    mrp: 410,
    price: 369,
  },
  {
    id: 25,
    name: "Sample Item 25",
    barcode: "515253545556",
    mrp: 370,
    price: 333,
  },
  {
    id: 26,
    name: "Sample Item 26",
    barcode: "616263646566",
    mrp: 295,
    price: 266,
  },
  {
    id: 27,
    name: "Sample Item 27",
    barcode: "717273747576",
    mrp: 430,
    price: 387,
  },
  {
    id: 28,
    name: "Sample Item 28",
    barcode: "818283848586",
    mrp: 460,
    price: 414,
  },
  {
    id: 29,
    name: "Sample Item 29",
    barcode: "919293949596",
    mrp: 385,
    price: 347,
  },
  {
    id: 30,
    name: "Sample Item 30",
    barcode: "202122232425",
    mrp: 490,
    price: 441,
  },
];
export { SelectItemsTable };
