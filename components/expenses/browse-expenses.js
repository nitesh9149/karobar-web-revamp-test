"use client";
import { HeadingLg } from "../ui/typography";
import { SearchInput } from "../ui/input";
import { ExpenseCard, ExpenseList } from "./expense-card";
import { Button } from "../ui/button";
import { Dialog, DialogTrigger } from "../ui/dialog";
import { PlusIcon } from "../icons";
import { useExpenseCategories } from "@/query-mutations/expense";
import { useState } from "react";
import { useDebounce } from "@uidotdev/usehooks";
import { Skeleton } from "../ui/skeleton";
import {
  AddCategoryForm,
  CategoryDialogContent,
} from "./add-expense-category-form";

export function BrowseExpenses() {
  const [searchValue, setSearchValue] = useState("");
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const debouncedSearchValue = useDebounce(searchValue, 200);
  const {
    data: expenseCategories,
    hasNextPage,
    isLoading,
    fetchNextPage,
  } = useExpenseCategories({
    params: {
      search: debouncedSearchValue,
      type: "expense",
    },
  });
  const filteredExpenseCategories =
    expenseCategories?.pages.flatMap((page) => page.results) || [];

  return (
    <>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <HeadingLg>
            Expenses{" "}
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
              <AddCategoryForm
                onCategoryCreate={() => {
                  setShowCategoryDialog(false);
                }}
                mode="add"
                category={{ type: "expense" }}
              />
            </CategoryDialogContent>
          </Dialog>
        </div>
        <div className="mt-6">
          <SearchInput
            onValueChange={setSearchValue}
            size="slim"
            placeholder="Search category..."
          />
        </div>
      </div>
      <ExpenseList fetchNextPage={fetchNextPage} hasNextPage={hasNextPage}>
        <>
          {!isLoading ? (
            filteredExpenseCategories?.map(({ idx, name, total_amount }) => (
              <ExpenseCard
                key={idx}
                idx={idx}
                name={name}
                totalAmount={total_amount}
              />
            ))
          ) : (
            <ul>
              <li className="px-6 py-2">
                <Skeleton className="h-[45px]" />
              </li>
              <li className="px-6 py-2">
                <Skeleton className="h-[45px]" />
              </li>
              <li className="px-6 py-2">
                <Skeleton className="h-[45px]" />
              </li>
              <li className="px-6 py-2">
                <Skeleton className="h-[45px]" />
              </li>
            </ul>
          )}
        </>
      </ExpenseList>
    </>
  );
}
