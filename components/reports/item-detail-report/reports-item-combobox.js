import React, { useState } from "react";
import { cn, getFirstCharUpperCase } from "@/utils";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "@/components/ui/combobox";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useInfiniteInventorySearchList } from "@/query-mutations/inventory";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTranslation } from "next-i18next";

const ReportsItemCombobox = React.forwardRef(function (
  {
    value,
    disabled = false,
    onChange,
    placeholder,
    contentClassname,
    autoFocus = false,
    ...props
  },
  ref,
) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfiniteInventorySearchList(
      { search: debouncedQuery, ordering: "-created_on" },
      { gcTime: 0 },
    );

  const itemsCount = data?.pages?.[0]?.count ?? 0;
  const itemsData = data?.pages.flatMap((page) => page.results);

  const [selectContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: itemsData?.length,
      totalDbRowCount: itemsCount,
    });

  return (
    <Combobox
      by="idx"
      immediate
      disabled={disabled}
      value={value}
      onChange={(value) => {
        onChange(value);
      }}
    >
      <ComboboxInput
        ref={ref}
        intent="transparent"
        size="slim"
        className="w-[300px] pr-8"
        autoFocus={autoFocus}
        placeholder={placeholder ?? t("searchItems")}
        disabled={disabled}
        displayValue={(val) => val?.name}
        onChange={(event) => setQuery(event.target.value)}
        {...props}
      />
      <ComboboxContent
        portal={false}
        onScroll={fetchMoreOnBottomReached}
        ref={selectContainerRef}
        afterLeave={() => setQuery("")}
        className={cn(
          "max-h-[200px] overflow-y-auto scrollbar-thin z-50 w-full",
          contentClassname,
        )}
      >
        {isLoading ? (
          <ComboboxLoader />
        ) : itemsCount < 1 ? (
          <ComboboxEmpty />
        ) : (
          <>
            {itemsData?.map((item) => (
              <ComboboxItem key={item.idx} value={item}>
                <div className="flex text-12 gap-2 justify-start items-center mr-2">
                  <Avatar className="size-6">
                    <AvatarImage src={item?.item_image}></AvatarImage>
                    <AvatarFallback className="text-12 font-medium text-default bg-surface">
                      {getFirstCharUpperCase(item?.name)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                {item.name}
              </ComboboxItem>
            ))}
          </>
        )}
        {isFetchingNextPage && <ComboboxLoader />}
      </ComboboxContent>
    </Combobox>
  );
});

ReportsItemCombobox.displayName = "ReportsItemCombobox";

export { ReportsItemCombobox };
