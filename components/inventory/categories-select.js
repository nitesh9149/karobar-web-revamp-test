import { forwardRef, useState } from "react";
import { FormControl } from "../ui/form";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "../ui/combobox";
import { useAllInventoryCategories } from "@/query-mutations/inventory";
import { PlusIcon } from "../icons";
import { useToast } from "@/hooks/use-toast";
import { useCreateOrUpdateInventoryCategory } from "@/query-mutations/inventory-categories";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/utils";

export const ItemCategories = forwardRef(function (
  {
    value,
    onChange,
    placeholder = "Category",
    type = "form",
    className,
    ...props
  },
  ref
) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);
  const { data: categories, isLoading } = useAllInventoryCategories({
    search: debouncedQuery,
  });

  const { toast } = useToast();

  const createCategoryMutation = useCreateOrUpdateInventoryCategory({
    mode: "add",
    onSuccess: (data) => {
      onChange(data?.idx);
    },
    onError: (error) => {
      const message = error?.response?.data?.detail?.name?.[0];
      toast({
        title: message || "An Error Occured",
        intent: "destructiveOutline",
      });
    },
  });

  console.log("query", query, debouncedQuery);

  return (
    <Combobox
      value={value}
      immediate
      onChange={(value) => {
        onChange(value);
        if (value?.idx === null) {
          createCategoryMutation.mutate({ name: query });
        }
      }}
    >
      {type === "form" ? (
        <FormControl>
          <ComboboxInput
            ref={ref}
            intent="transparent"
            placeholder={placeholder}
            displayValue={(value) =>
              categories?.find((cat) => cat.idx === value)?.name || query
            }
            onChange={(event) => setQuery(event.target.value)}
            {...props}
          />
        </FormControl>
      ) : (
        <ComboboxInput
          ref={ref}
          intent="transparent"
          size="slim"
          className={cn("pr-8 max-w-[170px] hover:bg-transparent", className)}
          placeholder={placeholder}
          displayValue={(value) => {
            const findLabel = categories?.find(
              (cat) => cat.idx === value
            )?.name;
            return value === "all" ? "All Categories" : findLabel || query;
          }}
          onChange={(event) => setQuery(event.target.value)}
          {...props}
        />
      )}
      <ComboboxContent
        anchor="bottom-start"
        sameAsInputWidth={type !== "filter"}
        className={cn("!max-h-[280px]", type === "filter" && "!max-w-[300px]")}
        afterLeave={() => setQuery("")}
      >
        {type === "form" && query.length > 0 && categories?.length < 1 ? (
          <ComboboxItem value={{ idx: null, name: debouncedQuery }}>
            <span className="mr-2">
              <PlusIcon />
            </span>
            {`Add "${query}" to Categories`}
          </ComboboxItem>
        ) : isLoading ? (
          <ComboboxLoader />
        ) : categories?.length < 1 ? (
          <ComboboxEmpty />
        ) : (
          <>
            {type === "filter" && query === "" && (
              <ComboboxItem value="all">All Categories</ComboboxItem>
            )}
            {categories?.map((category) => (
              <ComboboxItem key={category.idx} value={category.idx}>
                {category.name}
              </ComboboxItem>
            ))}
          </>
        )}
      </ComboboxContent>
    </Combobox>
  );
});
ItemCategories.displayName = "ItemCategories";
