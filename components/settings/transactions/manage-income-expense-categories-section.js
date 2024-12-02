import { SearchInput } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { ManageIncomeExpenseCategoriesTable } from "./manage-income-expense-categories-table";
import { useDebounce } from "@/hooks/use-debounce";
import mixpanel from "@/lib/mixpanel";

function ManageIncomeExpenseCategoriesSection({ type }) {
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearch = useDebounce(searchValue);

  useEffect(() => {
    if (debouncedSearch) {
      mixpanel.trackSearchCategory({
        incomeCategory: type === "income" ? true : null,
        expenseCategory: type === "expense" ? true : null,
      });
    }
  }, [debouncedSearch, type]);

  return (
    <>
      <SearchInput
        value={searchValue}
        onValueChange={setSearchValue}
        size="slim"
        placeholder="Search category..."
      />
      <ManageIncomeExpenseCategoriesTable
        type={type}
        debouncedSearch={debouncedSearch}
      />
    </>
  );
}
export { ManageIncomeExpenseCategoriesSection };
