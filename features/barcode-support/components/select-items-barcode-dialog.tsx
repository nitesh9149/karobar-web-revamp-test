import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { SelectItemsTable } from "./select-items-table";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { useTranslation } from "@/lib/next-i18next";

const SelectItemsBarcodeDialog = ({
  children,
  isDialogOpen,
  setIsDialogOpen,
  onSubmit,
  existingItems = [],
}) => {
  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        className="max-w-[800px]"
        title="Select Items to Generate Barcode"
      >
        <div>
          <SelectItemsBarcodeDialogContent
            setIsDialogOpen={setIsDialogOpen}
            onSubmit={onSubmit}
            existingItems={existingItems}
          />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
};

const SelectItemsBarcodeDialogContent = ({
  setIsDialogOpen,
  onSubmit,
  existingItems,
}) => {
  const [searchValue, setSearchValue] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const { t } = useTranslation();
  return (
    <div className="min-h-[20rem] space-y-3">
      <div className="flex flex-start items-center gap-3 w-[443px]">
        <SearchInput
          value={searchValue}
          onValueChange={setSearchValue}
          size="slim"
          intent="transparent"
          placeholder="Search items by name, code ..."
        />
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger intent="outline">
            <SelectValue placeholder="Select Category">
              {selectedCategory || "All Categories"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent
            sameAsTriggerWidth={false}
            occupyAvailableHeight={false}
          >
            {categories.map(({ label, value }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <SelectItemsTable
        setIsDialogOpen={setIsDialogOpen}
        onSubmit={onSubmit}
        existingItems={existingItems}
      />
    </div>
  );
};

const categories = [
  { label: "All Categories", value: "all" },
  { label: "Beverages", value: "beverages" },
  { label: "Snacks", value: "snacks" },
  { label: "Dairy", value: "dairy" },
  { label: "Bakery", value: "bakery" },
  { label: "Produce", value: "produce" },
];

export { SelectItemsBarcodeDialog };
