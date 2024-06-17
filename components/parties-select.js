import React, { useState } from "react";
import { cn } from "@/utils";
import Image from "next/image";
import { BodySm } from "./ui/typography";
import { FormControl } from "./ui/form";
import {
  useCreateOrUpdateParty,
  usePartiesList,
} from "@/query-mutations/parties";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "./ui/combobox";
import { Transition } from "@headlessui/react";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { PlusIcon } from "./icons";
import { useToast } from "@/hooks/use-toast";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

export const PartiesSelect = React.forwardRef(function PartiesSelect(
  { value, onChange, ...props },
  ref
) {
  const currencyFormatter = useCurrencyPositionFormatter();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const { data, isFetching, fetchNextPage, isFetched, isFetchingNextPage } =
    usePartiesList({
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
      const errorObj = response?.data?.detail;
      let key = Object.keys(errorObj)[0];
      const message = errorObj?.[key];
      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message[0] || "Something went wrong",
        });
      }
      return;
    },
  });

  return (
    <Combobox
      immediate
      by="idx"
      value={value}
      disabled={createPartyMutation.isPending}
      onChange={(value) => {
        if (!value) {
          createPartyMutation.mutate({ formData: { name: query } });
        }
        onChange(value);
      }}
    >
      <FormControl>
        <ComboboxInput
          ref={ref}
          intent="transparent"
          placeholder="Select a party"
          displayValue={(val) => val?.name}
          onChange={(event) => setQuery(event.target.value)}
          {...props}
        />
      </FormControl>
      <Transition
        leave="transition ease-in duration-100"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
        afterLeave={() => setQuery("")}
      >
        <ComboboxContent
          sameAsInputWidth
          portal={false}
          onScroll={fetchMoreOnBottomReached}
          ref={selectContainerRef}
          className="!max-h-[200px] overflow-y-auto scrollbar-thin z-50"
        >
          {query.length > 0 && partiesCount < 1 && (
            <ComboboxItem>
              <span className="mr-2">
                <PlusIcon />
              </span>
              {`Add "${query}" to Parties`}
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
                  "text-primary-hover ml-auto",
                  party.balance < 0 && "text-secondary-hover"
                )}
              >
                {currencyFormatter(Math.abs(party?.balance ?? 0))}
              </BodySm>
            </ComboboxItem>
          ))}
          {isFetchingNextPage && "Fetching Next Page"}
        </ComboboxContent>
      </Transition>
    </Combobox>
  );
});
