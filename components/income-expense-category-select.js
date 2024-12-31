import React, { useState } from "react";
import { FormControl } from "./ui/form";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "./ui/combobox";
import { PlusIcon } from "./icons";
import { useToast } from "@/hooks/use-toast";
import {
  useAllIncomeExpenseCategories,
  useCreateOrUpdateIncomeExpenseCategory,
} from "@/features/income-expense/queries-mutations";
import mixpanel from "@/lib/mixpanel";
import { debounceMixpanelTracking } from "@/utils";

const debouncedTrackSearchCategory = debounceMixpanelTracking(
  ({ value, type }) => {
    // value must be defined in order to emit a search event
    if (value) {
      mixpanel.trackSearchCategory({
        expenseCategory: type === "expense" || null,
        incomeCategory: type === "income" || null,
      });
    }
  }
);

export const IncomeExpenseCategorySelect = React.forwardRef(function (
  {
    value,
    onChange,
    disabled,
    type,
    placeholder = "Search for category",
    ...props
  },
  ref
) {
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const { data: categoryData } = useAllIncomeExpenseCategories({
    params: { type },
  });

  const getFilteredCategoriesByName = (searchQuery) => {
    if (searchQuery) {
      return categoryData?.filter((category) => {
        return searchQuery
          .toLowerCase()
          .split(" ")
          .every((letter) => category.name.toLowerCase().includes(letter));
      });
    } else {
      return categoryData || [];
    }
  };

  const filteredCategories = getFilteredCategoriesByName(query);

  const createCategoryMutation = useCreateOrUpdateIncomeExpenseCategory({
    mode: "add",
    onSuccess: (response) => {
      onChange(response);
    },
    onError: (error) => {
      form.setError(
        "name",
        {
          message: error?.response?.data?.detail?.name?.[0],
          type: "custom",
        },
        { shouldFocus: true }
      );
    },
  });

  return (
    <Combobox
      by="idx"
      immediate
      value={value}
      disabled={createCategoryMutation.isPending || disabled}
      onChange={(value) => {
        if (query?.length > 100) {
          return toast({
            intent: "destructiveOutline",
            title: "Category should not exceed 100 characters.",
          });
        }

        onChange(value);
        if (value?.idx === null) {
          createCategoryMutation.mutate({ name: query, type: type });
        }
      }}
    >
      <FormControl>
        <ComboboxInput
          ref={ref}
          disabled={disabled}
          intent="transparent"
          className="pr-8"
          placeholder={placeholder}
          displayValue={(val) => val?.name}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            debouncedTrackSearchCategory({ value, type });
          }}
          {...props}
        />
      </FormControl>
      <ComboboxContent
        sameAsInputWidth
        portal={false}
        afterLeave={() => setQuery("")}
        className="!max-h-[200px] overflow-y-auto scrollbar-thin z-50 w-full"
      >
        {query.length > 0 && filteredCategories?.length < 1 && (
          <ComboboxItem
            className="break-all"
            value={{ idx: null, name: query }}
          >
            <span className="mr-2">
              <PlusIcon />
            </span>
            {`Add "${query}" to Category`}
          </ComboboxItem>
        )}
        {filteredCategories?.map((category) => (
          <ComboboxItem
            className="break-all"
            key={category.idx}
            value={category}
          >
            {category.name}
          </ComboboxItem>
        ))}
      </ComboboxContent>
    </Combobox>
  );
});

IncomeExpenseCategorySelect.displayName = "IncomeExpenseCategorySelect";
