import { forwardRef, useState } from "react";
import { FormControl } from "../ui/form";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "../ui/combobox";
import { useAllInventoryCategories } from "@/query-mutations/inventory";
import { PlusIcon } from "../icons";
import { useToast } from "@/hooks/use-toast";
import { useCreateOrUpdateInventoryCategory } from "@/query-mutations/inventory-categories";
import { useDebounce } from "@/hooks/use-debounce";

export const ItemCategories = forwardRef(function (
  { value, onChange, placeholder = "Enter Category", ...props },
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

  console.log({ categories });

  return (
    <Combobox
      value={value}
      disabled={createCategoryMutation.isPending}
      onChange={(value) => {
        onChange(value);
        if (value?.idx === null) {
          createCategoryMutation.mutate({ name: query });
        }
      }}
    >
      <FormControl>
        <ComboboxInput
          ref={ref}
          intent="transparent"
          placeholder={placeholder}
          displayValue={(value) =>
            categories?.find((cat) => cat.idx === value)?.name
          }
          onChange={(event) => setQuery(event.target.value)}
          {...props}
        />
      </FormControl>
      <ComboboxContent
        sameAsInputWidth
        className="!max-h-[280px]"
        afterLeave={() => setQuery("")}
      >
        {query.length > 0 && categories?.length < 1 && (
          <ComboboxItem value={{ idx: null, name: debouncedQuery }}>
            <span className="mr-2">
              <PlusIcon />
            </span>
            {`Add "${query}" to Categories`}
          </ComboboxItem>
        )}
        {isLoading ? (
          <p>loading...</p>
        ) : categories?.length < 1 ? (
          <div className="text-sidebar-primary-9">
            No Category Found and the error
          </div>
        ) : (
          categories?.map((category) => (
            <ComboboxItem key={category.idx} value={category.idx}>
              {category.name}
            </ComboboxItem>
          ))
        )}
      </ComboboxContent>
    </Combobox>
  );
});
ItemCategories.displayName = "ItemCategories";
