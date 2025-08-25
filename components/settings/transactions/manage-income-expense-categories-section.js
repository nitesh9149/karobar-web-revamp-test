import { SearchInput } from "@/components/ui/input";
import { useState } from "react";
import { ManageIncomeExpenseCategoriesTable } from "./manage-income-expense-categories-table";
import { useDebounce } from "@/hooks/use-debounce";
import mixpanel from "@/lib/mixpanel";
import { debounceMixpanelTracking } from "@/utils";
import { useTranslation } from "next-i18next";

const debouncedTrackSearchCategory = debounceMixpanelTracking(
  ({ type, value }) => {
    if (value) {
      mixpanel.trackSearchCategory({
        incomeCategory: type === "income" ? true : null,
        expenseCategory: type === "expense" ? true : null,
      });
    }
  },
);

function ManageIncomeExpenseCategoriesSection({ type }) {
  const { t } = useTranslation();
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearch = useDebounce(searchValue);

  return (
    <>
      <SearchInput
        size="slim"
        value={searchValue}
        onValueChange={(value) => {
          setSearchValue(value);
          debouncedTrackSearchCategory({ value, type });
        }}
        placeholder={`${t("searchCategory")}...`}
      />
      <ManageIncomeExpenseCategoriesTable
        type={type}
        debouncedSearch={debouncedSearch}
      />
    </>
  );
}
export { ManageIncomeExpenseCategoriesSection };
