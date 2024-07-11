import { useDebounce } from "@uidotdev/usehooks";
import { forwardRef, useState } from "react";
import { useInfinitePartiesList } from "@/query-mutations/parties";
import { FormControl } from "@/components/ui/form";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "@/components/ui/combobox";

export const PartiesComboBox = forwardRef(function (
  { value, onChange, placeholder = "Enter Category", ...props },
  ref
) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const { data, hasNextPage, isLoading, fetchNextPage } =
    useInfinitePartiesList({
      params: {
        search: debouncedQuery,
      },
    });

  const parties = data?.pages.flatMap((page) => page.results);

  return (
    <Combobox value={value} onChange={onChange}>
      <FormControl>
        <ComboboxInput
          ref={ref}
          intent="transparent"
          placeholder={placeholder}
          displayValue={(partyValue) => partyValue?.name}
          onChange={(event) => setQuery(event.target.value)}
          {...props}
        />
      </FormControl>
      <ComboboxContent
        portal={false}
        sameAsInputWidth
        className="bg-background z-50"
      >
        {!parties?.length ? (
          <div className="grid place-content-center py-4">
            No Parties Found.
          </div>
        ) : (
          parties?.map((party) => (
            <ComboboxItem key={party.idx} value={party}>
              {party.name}a
            </ComboboxItem>
          ))
        )}
      </ComboboxContent>
    </Combobox>
  );
});

const options = [
  { idx: "12223", name: "Hello" },
  { idx: "1223", name: "Name of the" },
];
PartiesComboBox.displayName = "PartiesComboBox";
