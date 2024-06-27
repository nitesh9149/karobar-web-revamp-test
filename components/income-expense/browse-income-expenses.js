"use client";

import { HeadingLg } from "../ui/typography";
import { SearchInput } from "../ui/input";
import { IncomeExpenseCard, IncomeExpenseList } from "./income-expense-card";
import { Button } from "../ui/button";
import { Dialog, DialogTrigger } from "../ui/dialog";
import { PlusIcon } from "../icons";
import { useIncomeExpenseCategories } from "@/query-mutations/income-expense";
import { useRef, useState } from "react";
import { useDebounce } from "@uidotdev/usehooks";
import { Skeleton } from "../ui/skeleton";
import {
  AddEditCategoryForm,
  CategoryDialogContent,
} from "./add-edit-income-expense-category-form";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "../ui/empty-state";
import Image from "next/image";
import { VirtualizedBrowseList } from "../virtualized-browse-list";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useFetchNextDataOnLastVirtualizedItem } from "@/hooks/use-fetch-next-data-on-last-virtualized-item";

export function BrowseIncomeExpenses({ type = "expense" }) {
  const [searchValue, setSearchValue] = useState("");
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const debouncedSearchValue = useDebounce(searchValue, 200);
  const parentRef = useRef();
  const {
    data: expenseCategories,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    isLoading,
  } = useIncomeExpenseCategories({
    params: {
      search: debouncedSearchValue,
      type: type,
    },
  });
  const filteredExpenseCategories =
    expenseCategories?.pages.flatMap((page) => page.results) || [];

  const virtualizer = useVirtualizer({
    count: hasNextPage
      ? filteredExpenseCategories.length + 1
      : filteredExpenseCategories.length,
    estimateSize: () => 64,
    getScrollElement: () => parentRef.current,
  });

  const items = virtualizer.getVirtualItems();

  useFetchNextDataOnLastVirtualizedItem({
    items,
    totalFetchedCount: filteredExpenseCategories.length,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  });

  const typeTitle = type === "income" ? "Income" : "Expense";

  return (
    <>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <HeadingLg>
            {typeTitle + "s"}{" "}
            {expenseCategories?.pages[0].count > 0
              ? `(${expenseCategories?.pages[0].count})`
              : ""}
          </HeadingLg>
          <Dialog
            open={showCategoryDialog}
            onOpenChange={setShowCategoryDialog}
          >
            <DialogTrigger asChild>
              <Button intent="neutralAccent" size="2" iconStart={PlusIcon}>
                Add Category
              </Button>
            </DialogTrigger>
            <CategoryDialogContent title="Add New Category">
              <AddEditCategoryForm
                onCategoryCreate={() => {
                  setShowCategoryDialog(false);
                }}
                mode="add"
                category={{ type: type }}
              />
            </CategoryDialogContent>
          </Dialog>
        </div>
        <div className="mt-6">
          <SearchInput
            value={searchValue}
            onValueChange={setSearchValue}
            size="slim"
            placeholder="Search category..."
          />
        </div>
      </div>

      <VirtualizedBrowseList
        ref={parentRef}
        isLoading={isLoading}
        loader={<IncomeExpenseCardSkeleton />}
        virtualizer={virtualizer}
        empty={<NoCategoriesEmptyView />}
      >
        {items.map((virtualRow) => {
          const isLoaderRow =
            virtualRow.index > filteredExpenseCategories.length - 1;
          const expenseCategories = filteredExpenseCategories[virtualRow.index];
          return (
            <div
              key={isLoaderRow ? virtualRow.index : virtualRow.key}
              data-index={virtualRow.index}
              ref={virtualizer.measureElement}
            >
              {isLoaderRow ? (
                <IncomeExpenseCardSkeleton />
              ) : (
                <IncomeExpenseCard
                  key={expenseCategories.idx}
                  idx={expenseCategories.idx}
                  name={expenseCategories.name}
                  type={expenseCategories.type}
                  totalAmount={expenseCategories.total_amount}
                />
              )}
            </div>
          );
        })}
      </VirtualizedBrowseList>
    </>
  );
}

function IncomeExpenseCardSkeleton() {
  return [...Array(10).keys()].map((id) => (
    <div key={id} className="py-4 px-6">
      <div className="flex gap-3">
        <div className="flex flex-col flex-grow gap-2.5">
          <Skeleton className="h-2.5 rounded-5 w-1/5" />
          <Skeleton className="h-2.5 rounded-5 w-1/2" />
        </div>
      </div>
    </div>
  ));
}
function NoCategoriesEmptyView() {
  return (
    <Empty className="max-w-[356px]">
      <figure className="w-full max-w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>No Categories Data Found</EmptyTitle>
        <EmptyDescription>
          Please search different category name or create new category.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
