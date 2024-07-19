import { SearchInput } from "@/components/ui/input";
import { useState } from "react";
import { ManageIncomeExpenseCategoriesTable } from "./manage-income-expense-categories-table";
import { useDebounce } from "@/hooks/use-debounce";

function ManageIncomeExpenseCategoriesSection({ type }) {
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearch = useDebounce(searchValue);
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
