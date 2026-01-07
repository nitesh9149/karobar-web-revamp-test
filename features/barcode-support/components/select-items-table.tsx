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
  TableSkeleton,
} from "@/components/ui/table";
import { IncreaseOrDecreaseNumberInput } from "@/features/quick-pos/components/increase-decrease-number-input";
import { useState } from "react";
import { DialogClose, DialogFooterBordered } from "@/components/ui/dialog";
import { useTranslation } from "@/lib/next-i18next";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty-state";
import Image from "next/image";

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
  itemsList: Item[];
  tableContainerRef: React.RefObject<HTMLDivElement>;
  fetchMoreOnBottomReached: () => void;
  isFetchingNextPage: boolean;
  itemsCount?: number;
}

function SelectItemsTable({
  onSubmit,
  setIsDialogOpen,
  existingItems = [],
  itemsList,
  tableContainerRef,
  fetchMoreOnBottomReached,
  isFetchingNextPage,
  itemsCount,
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
      <div className="min-h-96">
        {itemsCount === 0 ? (
          <ItemDetailEmptySection />
        ) : (
          <Table
            ref={tableContainerRef}
            onTableContainerScroll={fetchMoreOnBottomReached}
            containerClassName="max-h-[calc(100vh-300px)]"
          >
            <TableHeader>
              <TableRow>
                <TableHead className="w-8"></TableHead>
                <TableHead className="span">{t("item")}</TableHead>
                <TableHead>{t("itemCode")}</TableHead>
                <TableHead action>{t("quantity")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {itemsList?.map((item) => (
                <SelectItemsTableRow
                  key={item.id}
                  item={item}
                  selectedItem={selectedItems[item.id]}
                  onCheckboxChange={handleCheckboxChange}
                  onQuantityChange={handleQuantityChange}
                />
              ))}
              {isFetchingNextPage && <TableSkeleton row={4} col={4} />}
            </TableBody>
          </Table>
        )}
      </div>

      <DialogFooterBordered>
        <DialogClose asChild>
          <Button intent="outline">{t("cancel")}</Button>
        </DialogClose>
        <Button
          disabled={Object.keys(selectedItems).length === 0}
          onClick={handleSubmit}
        >
          {t("addItems")}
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

  const { t } = useTranslation();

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
            className="w-[126px]"
            size="2"
            intent="neutralAccent"
          >
            {t("add")}
          </Button>
        )}
        {isSelected && (
          <IncreaseOrDecreaseNumberInput
            count={quantity}
            setCount={handleQuantityUpdate}
            disabled={false}
            limit={500}
          />
        )}
      </TableCell>
    </TableRow>
  );
};

const ItemDetailEmptySection = () => {
  const { t } = useTranslation();
  return (
    <Empty className="max-w-[356px] py-6">
      <figure className="w-full max-w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>{t("itemNotFound")}</EmptyTitle>
      </EmptyHeader>
    </Empty>
  );
};

export { SelectItemsTable };
