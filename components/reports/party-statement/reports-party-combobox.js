import React, { useState } from "react";
import { cn } from "@/utils";
import Image from "next/image";
import { BodySm } from "@/components/ui/typography";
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
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useInfinitePartiesSearchList } from "@/features/parties/queries-mutations";
import { useTranslation } from "@/lib/next-i18next";

const ReportsPartyCombobox = React.forwardRef(function (
  {
    value,
    viewOnCashItem = false,
    showPartyBalance = true,
    disabled,
    onChange,
    placeholder,
    contentClassname,
    autoFocus = true,
    ...props
  },
  ref,
) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);
  const currencyFormatter = useCurrencyPositionFormatter();

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfinitePartiesSearchList({
      params: { search: debouncedQuery },
      gcTime: 0,
    });

  const partiesCount = data?.pages?.[0]?.count ?? 0;
  const partiesData = data?.pages.flatMap((page) => page.results);

  const [selectContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: partiesData?.length,
      totalDbRowCount: partiesCount,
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
        placeholder={t(placeholder || "searchForParty")}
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
        ) : partiesCount < 1 ? (
          <ComboboxEmpty />
        ) : (
          <>
            {partiesData?.map((party) => (
              <ComboboxItem key={party.idx} value={party}>
                <div className="flex items-center justify-start gap-2 mr-2">
                  <figure className="size-[24px] relative overflow-hidden flex-shrink-0">
                    <Image
                      fill
                      className="rounded-3"
                      style={{ objectFit: "cover" }}
                      alt={`avatar of ${party.name}`}
                      src={party?.party_image || "/img/avatar.png"}
                    />
                  </figure>
                  {party.name}
                </div>
                {showPartyBalance && (
                  <BodySm
                    className={cn(
                      "text-primary ml-auto text-nowrap",
                      party.balance === 0 && "text-default",
                      party.balance < 0 && "text-error",
                    )}
                  >
                    {currencyFormatter(Math.abs(party?.balance ?? 0))}
                  </BodySm>
                )}
              </ComboboxItem>
            ))}
          </>
        )}
        {isFetchingNextPage && <ComboboxLoader />}
      </ComboboxContent>
    </Combobox>
  );
});

ReportsPartyCombobox.displayName = "ReportsPartyCombobox";

export { ReportsPartyCombobox };
