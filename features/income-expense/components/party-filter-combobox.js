import React, { useState } from "react";
import Image from "next/image";

import { CrossIcon } from "@/components/icons";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "@/components/ui/combobox";
import { IconButton } from "@/components/ui/icon-button";
import { BodySm } from "@/components/ui/typography";

import { useInfinitePartiesSearchList } from "@/features/parties/queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useTranslation } from "@/lib/next-i18next";
import { cn } from "@/utils";

function PartyFilterCombobox({ value, onChange, className }) {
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

  const hasSelectedParty = Boolean(value?.idx);

  return (
    <Combobox by="idx" immediate value={value} onChange={onChange}>
      <div className="relative">
        <ComboboxInput
          intent="outline"
          size="slim"
          isIconDisplay={!hasSelectedParty}
          className={cn("w-[200px] pr-8 placeholder:text-default ", className)}
          placeholder={t("selectParty")}
          displayValue={(party) => party?.name}
          onChange={(event) => setQuery(event.target.value)}
        />
        {hasSelectedParty && (
          <IconButton
            size="1"
            intent="ghost"
            label="Clear party filter"
            onClick={() => onChange("")}
            className="absolute -translate-y-1/2 right-2 top-1/2"
          >
            <CrossIcon />
          </IconButton>
        )}
      </div>
      <ComboboxContent
        portal={false}
        onScroll={fetchMoreOnBottomReached}
        ref={selectContainerRef}
        afterLeave={() => setQuery("")}
        className="max-h-[200px] min-w-[300px] overflow-y-auto scrollbar-thin z-50"
      >
        {isLoading ? (
          <ComboboxLoader />
        ) : partiesCount < 1 ? (
          <ComboboxEmpty />
        ) : (
          partiesData?.map((party) => (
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
              <BodySm
                className={cn(
                  "text-primary ml-auto text-nowrap",
                  party.balance === 0 && "text-default",
                  party.balance < 0 && "text-error",
                )}
              >
                {currencyFormatter(Math.abs(party?.balance ?? 0))}
              </BodySm>
            </ComboboxItem>
          ))
        )}
        {isFetchingNextPage && <ComboboxLoader />}
      </ComboboxContent>
    </Combobox>
  );
}

export { PartyFilterCombobox };
