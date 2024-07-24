import React, { useState } from "react";
import { cn } from "@/utils";
import Image from "next/image";
import { BodySm } from "./ui/typography";
import { FormControl } from "./ui/form";
import {
  useCreateOrUpdateParty,
  useInfinitePartiesList,
} from "@/query-mutations/parties";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "./ui/combobox";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { PlusIcon } from "./icons";
import { useToast } from "@/hooks/use-toast";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

const PartiesCombobox = React.forwardRef(function (
  {
    value,
    viewOnCashItem = false,
    disabled,
    onChange,
    placeholder = "Search for party",
    contentClassname,
    autoFocus = false,
    ...props
  },
  ref
) {
  const currencyFormatter = useCurrencyPositionFormatter();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfinitePartiesList({
      params: {
        search: debouncedQuery,
      },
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

  const { toast } = useToast();

  const createPartyMutation = useCreateOrUpdateParty({
    mode: "add",
    onSuccess: (response) => {
      onChange(response);
    },
    onError: ({ response }) => {
      const errorMessage = response?.data?.detail;
      return toast({
        intent: "destructiveOutline",
        title: errorMessage || "Something went wrong",
      });
    },
  });
  return (
    <Combobox
      by="idx"
      immediate
      disabled={disabled}
      value={value}
      onChange={(value, e) => {
        onChange(value);
        if (value?.idx === null) {
          createPartyMutation.mutate({ formData: { name: query } });
        }
      }}
    >
      <FormControl>
        <ComboboxInput
          ref={ref}
          intent="transparent"
          autoFocus={autoFocus}
          placeholder={placeholder}
          disabled={disabled}
          displayValue={(val) => val?.name}
          onChange={(event) => setQuery(event.target.value)}
          {...props}
        />
      </FormControl>
      <ComboboxContent
        portal={false}
        onScroll={fetchMoreOnBottomReached}
        ref={selectContainerRef}
        afterLeave={() => setQuery("")}
        className={cn(
          "!max-h-[200px] overflow-y-auto scrollbar-thin z-50 w-full",
          contentClassname
        )}
      >
        {query.length > 0 && partiesCount < 1 ? (
          <ComboboxItem value={{ idx: null, name: debouncedQuery, balance: 0 }}>
            <span className="mr-2">
              <PlusIcon />
            </span>
            {`Add "${query}" to Parties`}
          </ComboboxItem>
        ) : isLoading ? (
          <ComboboxLoader />
        ) : partiesCount < 1 ? (
          <ComboboxEmpty />
        ) : (
          <>
            {viewOnCashItem && (
              <ComboboxItem value={{ idx: "cash", name: "Cash Sales" }}>
                <div className="flex justify-start gap-2 items-center">
                  <Image
                    src="/img/cash-sale.png"
                    alt="cash sale"
                    width={24}
                    height={24}
                    className="rounded-3"
                  />
                  <BodySm className="text-default">Cash Sales</BodySm>
                </div>
              </ComboboxItem>
            )}
            {partiesData?.map((party) => (
              <ComboboxItem key={party.idx} value={party}>
                <div className="flex justify-start gap-2 items-center">
                  <Image
                    src={party?.image || "/img/avatar.png"}
                    alt={`avatar of ${party.name}`}
                    width={24}
                    height={24}
                    className="rounded-3"
                  />
                  {party.name}
                </div>
                <BodySm
                  className={cn(
                    "text-primary-hover ml-auto text-nowrap",
                    party.balance < 0 && "text-secondary-hover"
                  )}
                >
                  {currencyFormatter(Math.abs(party?.balance ?? 0))}
                </BodySm>
              </ComboboxItem>
            ))}
          </>
        )}
        {isFetchingNextPage && <ComboboxLoader />}
      </ComboboxContent>
    </Combobox>
  );
});

PartiesCombobox.displayName = "PartiesCombobox";

export { PartiesCombobox };
