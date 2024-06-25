import React, { useState } from "react";
import { FormControl } from "./ui/form";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "./ui/combobox";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { PlusIcon } from "./icons";
import { useToast } from "@/hooks/use-toast";
import {
  useCreateOrUpdateIncomeExpenseCategory,
  useIncomeExpenseCategories,
} from "@/query-mutations/income-expense";

export const IncomeExpenseCategorySelect = React.forwardRef(
  function IncomeExpenseCategorySelect(
    {
      value,
      onChange,
      type,
      readOnlyMode,
      placeholder = "Search for category",
      ...props
    },
    ref
  ) {
    const [query, setQuery] = useState("");
    const debouncedQuery = useDebounce(query);

    const { data, isFetching, fetchNextPage, isFetchingNextPage } =
      useIncomeExpenseCategories({
        params: {
          search: debouncedQuery,
          type: type,
        },
      });
    const categoryCount = data?.pages?.[0]?.count ?? 0;
    const categoryData = data?.pages.flatMap((page) => page.results);

    const [selectContainerRef, fetchMoreOnBottomReached] =
      useFetchNextDataOnBottomReached({
        fetchNextPage,
        isFetching,
        totalFetchedCount: categoryData?.length,
        totalDbRowCount: categoryCount,
      });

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
        disabled={createCategoryMutation.isPending}
        onChange={(value, e) => {
            console.log("val",value)
          onChange(value);
          if (value?.idx === null) {
            createCategoryMutation.mutate({ name: query, type: type });
          }
        }}
      >
        <FormControl>
          <ComboboxInput
            ref={ref}
            disabled={readOnlyMode}
            intent="transparent"
            placeholder={placeholder}
            displayValue={(val) => val?.name}
            onChange={(event) => setQuery(event.target.value)}
            {...props}
          />
        </FormControl>
        <ComboboxContent
          sameAsInputWidth
          portal={false}
          onScroll={fetchMoreOnBottomReached}
          ref={selectContainerRef}
          afterLeave={() => setQuery("")}
          className="!max-h-[200px] overflow-y-auto scrollbar-thin z-50 w-full"
        >
          {query.length > 0 && categoryCount < 1 && (
            <ComboboxItem value={{ idx: null, name: debouncedQuery }}>
              <span className="mr-2">
                <PlusIcon />
              </span>
              {`Add "${query}" to Category`}
            </ComboboxItem>
          )}
          {categoryData?.map((category) => (
            <ComboboxItem key={category.idx} value={category}>
              {category.name}
            </ComboboxItem>
          ))}
          {isFetchingNextPage && "Fetching Next Page"}
        </ComboboxContent>
      </Combobox>
    );
  }
);
