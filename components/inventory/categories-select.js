import { useDebounce } from "@uidotdev/usehooks";
import { forwardRef, useState } from "react";
import { FormControl } from "../ui/form";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "../ui/combobox";
import { useAllInventoryCategories } from "@/query-mutations/inventory";

export const ItemCategories = forwardRef(function (
  { value, onChange, placeholder = "Enter Category", ...props },
  ref
) {
  const [isCategoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const { data: categories, isLoading } = useAllInventoryCategories({
    search: debouncedQuery,
  });

  return (
    <Combobox value={value} onChange={onChange}>
      <FormControl>
        <ComboboxInput
          ref={ref}
          intent="transparent"
          placeholder={placeholder}
          displayValue={(id) => {
            const selectedCategory = categories?.find(
              (category) => category?.idx === id
            )?.name;
            return selectedCategory;
          }}
          onChange={(event) => setQuery(event.target.value)}
          {...props}
        />
      </FormControl>
      <ComboboxContent sameAsInputWidth>
        {isLoading ? (
          <p>loading...</p>
        ) : categories.length ? (
          categories.map((category) => (
            <ComboboxItem key={category.idx} value={category.idx}>
              {category.name}
            </ComboboxItem>
          ))
        ) : (
          <p>No Results Found</p>
        )}
      </ComboboxContent>
    </Combobox>
  );
});
ItemCategories.displayName = "ItemCategories";
