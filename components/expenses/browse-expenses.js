"use client";
import { HeadingLg } from "../ui/typography";
import { SearchInput } from "../ui/input";
import { ExpenseCard, ExpenseList } from "./expense-card";
import { AddCategoryForm, CategoryDialogContent } from "../add-category-form";
import { Button } from "../ui/button";
import { Dialog, DialogTrigger } from "../ui/dialog";
import { PlusIcon } from "../icons";

export function BrowseExpenses() {
  return (
    <>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <HeadingLg>Expenses (42)</HeadingLg>
          <Dialog>
            <DialogTrigger asChild>
              <Button intent="neutralAccent" size="2" iconStart={PlusIcon}>
                Add Category
              </Button>
            </DialogTrigger>
            <CategoryDialogContent title="Add New Category">
              <AddCategoryForm />
            </CategoryDialogContent>
          </Dialog>
        </div>
        <div className="mt-6">
          <SearchInput size="slim" placeholder="Search category..." />
        </div>
      </div>
      <ExpenseList>
        {[...Array(20).keys()].map((id) => (
          <ExpenseCard key={id + 1} id={id + 1} />
        ))}
      </ExpenseList>
    </>
  );
}
