import React, { forwardRef, useState } from "react";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useDebounce } from "@/hooks/use-debounce";
import {
  useCreateOrUpdatePartyCategory,
  usePartyCategories,
} from "@/features/parties/queries-mutations";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "@/components/ui/combobox";
import { PlusIcon } from "@/components/icons";

export default function DemoPage() {
  const [value, onChange] = useState(null);
  const [value2, onChange2] = useState(null);

  return (
    <Page>
      <PartyCategoryCombobox value={value} onChange={onChange} />
      <PartyCategoryCombobox value={value2} onChange={onChange2} />
    </Page>
  );
}

DashboardLayoutWrapper(DemoPage);

const PartyCategoryCombobox = forwardRef(function (
  { value, onChange },
  inputRef
) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const { data: partyCategories, isLoading } = usePartyCategories({
    search: debouncedQuery,
  });

  const { mutate: createPartyCategoryMutateFn, isPending } =
    useCreateOrUpdatePartyCategory(false, {
      onSuccess: (data) => {
        onChange(data);
      },
      onError: (error) => {
        const message =
          error?.response?.data?.detail?.name?.[0] || "Something went wrong";
        toast({ title: message, intent: "destructiveOutline" });
      },
    });

  console.log({ isPending, value });

  return (
    <Combobox
      by="idx"
      immediate
      disabled={isPending}
      value={value}
      onChange={(newValue) => {
        const createNewEntry = newValue?.idx === null;
        if (createNewEntry) {
          createPartyCategoryMutateFn({ name: query });
        }
        onChange(newValue === value || createNewEntry ? null : newValue);
      }}
    >
      <ComboboxInput
        ref={inputRef}
        isCreating={isPending}
        intent="transparent"
        placeholder="Search party category..."
        onChange={(event) => setQuery(event.target.value)}
        displayValue={(value) => {
          return isPending ? "Creating...." : value?.name;
        }}
      />

      <ComboboxContent
        portal={false}
        sameAsInputWidth
        afterLeave={() => setQuery("")}
        className="max-h-[200px]"
      >
        {query.length > 0 && !partyCategories?.length ? (
          <ComboboxItem value={{ idx: null, name: query }}>
            <span className="mr-2">
              <PlusIcon />
            </span>
            Add {query} to Categories
          </ComboboxItem>
        ) : isLoading ? (
          <ComboboxLoader />
        ) : (
          partyCategories?.map((partyCategory) => (
            <ComboboxItem key={partyCategory.idx} value={partyCategory}>
              {partyCategory.name}
            </ComboboxItem>
          ))
        )}
      </ComboboxContent>
    </Combobox>
  );
});

PartyCategoryCombobox.displayName = "PartyCategoryComboBox";
