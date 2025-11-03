import { forwardRef, useState } from "react";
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
import { cn, debounceMixpanelTracking } from "@/utils";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";

const debouncedTrackSearchCategory = debounceMixpanelTracking(({ value }) => {
  // value must be defined in order to emit a search event
  if (value) {
    mixpanel.trackSearchCategory({ itemCategory: true });
  }
});

export const ItemCategoriesCombobox = forwardRef(function (
  {
    value,
    onChange,
    placeholder = "Category",
    portal = true,
    type = "form",
    className,
    ...props
  },
  ref,
) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);
  const { data: categories, isLoading } = useAllInventoryCategories({
    search: debouncedQuery,
  });

  const { toast } = useToast();

  const createCategoryMutation = useCreateOrUpdateInventoryCategory({
    mode: "add",
    onSuccess: (data) => {
      onChange(data);
    },
    onError: (error) => {
      const message = error?.response?.data?.detail?.name?.[0];
      toast({
        title: message || t("somethingWentWrong"),
        intent: "destructiveOutline",
      });
    },
  });

  return (
    <Combobox
      value={value}
      immediate
      onChange={(val) => {
        if (query?.length > 100) {
          return toast({
            intent: "destructiveOutline",
            title: t("categoryShouldNotExceed100Chars"),
          });
        }
        onChange(val);
        if (val?.idx === null) {
          createCategoryMutation.mutate({ name: query });
        }
      }}
    >
      <ComboboxInput
        ref={ref}
        by="idx"
        intent="transparent"
        size={type === "filter" ? "slim" : "normal"}
        className={cn(
          "pr-8 break-all",
          type === "filter" && "max-w-[170px] hover:bg-transparent",
          className,
        )}
        placeholder={placeholder}
        displayValue={(val) => val?.name}
        onChange={(event) => {
          const value = event.target.value;
          setQuery(value);
          debouncedTrackSearchCategory({ value });
        }}
        {...props}
      />
      <ComboboxContent
        anchor="bottom-start"
        sameAsInputWidth={type !== "filter"}
        portal={portal}
        className={cn(
          "!max-h-[280px] z-10",
          type === "filter" && "max-w-[300px]",
        )}
        afterLeave={() => setQuery("")}
      >
        {type === "form" && query.length > 0 && categories?.length < 1 ? (
          <ComboboxItem
            className="break-all"
            value={{ idx: null, name: debouncedQuery, total_items: 0 }}
          >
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
            {type === "filter" &&
              (query === "" ||
                "allcategories".includes(
                  query.split(" ").join("").toLowerCase(),
                )) && <ComboboxItem value="all">All Categories</ComboboxItem>}
            {categories?.map((category) => (
              <ComboboxItem
                className="break-all"
                key={category.idx}
                value={category}
              >
                {category.name}
              </ComboboxItem>
            ))}
          </>
        )}
      </ComboboxContent>
    </Combobox>
  );
});
ItemCategoriesCombobox.displayName = "ItemCategoriesCombobox";
