"use client";
import { HeadingLg } from "../ui/typography";
import { SearchInput } from "../ui/input";
import { ExpenseCard, ExpenseList } from "./expense-card";
import { AddCategoryDialog } from "./add-category-dialog";

export function BrowseExpenses() {
  return (
    <>
      <div className="px-6 pb-6 pt-7">
        <div className="flex items-center justify-between">
          <HeadingLg>Expenses (42)</HeadingLg>
          <AddCategoryDialog />
        </div>
        <div className="mt-7">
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
