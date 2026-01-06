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
import { useDebounce } from "@/hooks/use-debounce";
import {
  useAllInventoryCategories,
  useInfiniteInventorySearchList,
} from "@/query-mutations/inventory";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";

const SelectItemsBarcodeDialog = ({
  children,
  isDialogOpen,
  setIsDialogOpen,
  onSubmit,
  existingItems = [],
}) => {
  const [searchValue, setSearchValue] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const debouncedSearch = useDebounce(searchValue);

  const { data: categoriesData } = useAllInventoryCategories();

  const { data, isFetchingNextPage, fetchNextPage, isFetching, isLoading } =
    useInfiniteInventorySearchList({
      search: debouncedSearch,
      ordering: "name",
      has_code: true,
      category: selectedCategory === "all" ? "" : selectedCategory,
    });

  const items = data?.pages.flatMap((page) => page.results);
  const itemsCount = data?.pages?.[0]?.count ?? 0;

  const modifiedItems = items?.map((item) => ({
    id: item?.idx,
    name: item?.name,
    barcode: item?.code,
    mrp: Number(item?.market_price),
    price: Number(item?.sales_price),
  }));

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: items?.length,
      totalDbRowCount: itemsCount,
    });

  return (
    <Dialog
      open={isDialogOpen}
      onOpenChange={(change) => {
        setIsDialogOpen(change);
        if (!change) {
          setSelectedCategory("all");
          setSearchValue("");
        }
      }}
    >
      <DialogTrigger asChild disabled={isLoading}>
        {children}
      </DialogTrigger>
      <DialogContentBordered
        className="max-w-[800px]"
        title="selectItemToGenerateBarcode"
      >
        <div>
          <SelectItemsBarcodeDialogContent
            setIsDialogOpen={setIsDialogOpen}
            onSubmit={(value) => {
              onSubmit(value);
              setSearchValue("");
              setSelectedCategory("all");
            }}
            existingItems={existingItems}
            searchValue={searchValue}
            setSearchValue={setSearchValue}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            isFetchingNextPage={isFetchingNextPage}
            items={modifiedItems}
            fetchMoreOnBottomReached={fetchMoreOnBottomReached}
            tableContainerRef={tableContainerRef}
            categories={categoriesData}
            itemsCount={itemsCount}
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
  searchValue,
  setSearchValue,
  selectedCategory,
  setSelectedCategory,
  isFetchingNextPage,
  items,
  fetchMoreOnBottomReached,
  tableContainerRef,
  categories = [],
  itemsCount,
}: {
  setIsDialogOpen: (open: boolean) => void;
  onSubmit: (items: any) => void;
  existingItems: any[];
  searchValue: string;
  setSearchValue: (value: string) => void;
  selectedCategory: string;
  setSelectedCategory: (value: string) => void;
  isFetchingNextPage: boolean;
  items: any[];
  fetchMoreOnBottomReached: () => void;
  tableContainerRef: any;
  categories?: Array<{ idx: string; name: string }>;
  itemsCount: number;
}) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-3">
      <div className="flex flex-start items-center gap-3 w-fit">
        <SearchInput
          value={searchValue}
          onValueChange={setSearchValue}
          size="slim"
          intent="transparent"
          placeholder="searchItemsByNameCode"
          className="w-[300px]"
        />
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger intent="outline" className="max-w-64">
            <SelectValue>
              {categories.find((cat) => cat.idx === selectedCategory)?.name ||
                t("allCategories")}
            </SelectValue>
          </SelectTrigger>
          <SelectContent
            sameAsTriggerWidth={false}
            occupyAvailableHeight={false}
            className="max-w-64"
          >
            <SelectItem value="all">{t("allCategories")}</SelectItem>
            {categories.map(({ name, idx }) => (
              <SelectItem key={idx} value={idx}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <SelectItemsTable
        setIsDialogOpen={setIsDialogOpen}
        onSubmit={onSubmit}
        existingItems={existingItems}
        itemsList={items}
        tableContainerRef={tableContainerRef}
        fetchMoreOnBottomReached={fetchMoreOnBottomReached}
        isFetchingNextPage={isFetchingNextPage}
        itemsCount={itemsCount}
      />
    </div>
  );
};

export { SelectItemsBarcodeDialog };
