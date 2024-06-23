"use client";

import { HeadingLg } from "../ui/typography";
import { SearchInput } from "../ui/input";
import { IncomeExpenseCard, IncomeExpenseList } from "./income-expense-card";
import { Button } from "../ui/button";
import { Dialog, DialogTrigger } from "../ui/dialog";
import { PlusIcon } from "../icons";
import { useIncomeExpenseCategories } from "@/query-mutations/income-expense";
import { useState } from "react";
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

export function BrowseIncomeExpenses({ type = "expense" }) {
  const [searchValue, setSearchValue] = useState("");
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const debouncedSearchValue = useDebounce(searchValue, 200);
  const {
    data: expenseCategories,
    hasNextPage,
    isLoading,
    fetchNextPage,
  } = useIncomeExpenseCategories({
    params: {
      search: debouncedSearchValue,
      type: type,
    },
  });
  const filteredExpenseCategories =
    expenseCategories?.pages.flatMap((page) => page.results) || [];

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
      <IncomeExpenseList
        fetchNextPage={fetchNextPage}
        hasNextPage={hasNextPage}
      >
        <>
          {!isLoading ? (
            filteredExpenseCategories.length ? (
              filteredExpenseCategories?.map(({ idx, name, total_amount }) => (
                <IncomeExpenseCard
                  key={idx}
                  idx={idx}
                  name={name}
                  type={type}
                  totalAmount={total_amount}
                />
              ))
            ) : (
              <NoCategoriesEmptyView />
            )
          ) : (
            <IncomeExpenseCardSkeleton />
          )}
        </>
      </IncomeExpenseList>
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
