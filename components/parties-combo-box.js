import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "@/components/ui/combobox";
import { FormControl } from "./ui/form";
import { useQuery } from "@tanstack/react-query";
import React, { forwardRef, useEffect, useRef, useState } from "react";
import { axios } from "@/lib/axios";
import { usePartiesList } from "@/query-mutations/parties";
import Image from "next/image";
import { BodySm } from "./ui/typography";
import { cn } from "@/utils";
import { useInView } from "react-intersection-observer";
import { useDebounce } from "@/hooks/use-debounce";
import { Button } from "./ui/button";
import { PlusIcon } from "./icons";

const PartiesComboBox = React.forwardRef(function PartySearchComboBox(
  { value, onChange, ...props },
  ref
) {
  const [query, setQuery] = useState("");
  const [isContentOpen, setIsContentOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 200);
  const { data, hasNextPage, isLoading, fetchNextPage } = usePartiesList({
    params: {
      search: debouncedQuery,
    },
  });

  const parties = data?.pages.flatMap((page) => page.results);
  const containerRef = useRef();
  const { ref: endRef, inView } = useInView({
    rootMargin: "0px 0px 100px 0px",
    root: containerRef.current,
  });

  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);

  return (
    <div>
      <Combobox immediate value={value} onChange={onChange}>
        <FormControl>
          <ComboboxInput
            ref={ref}
            intent="transparent"
            placeholder="Select Party"
            onFocus={() => !isContentOpen && setIsContentOpen(true)}
            displayValue={(party) => party?.name}
            onChange={(event) => setQuery(event.target.value)}
            {...props}
          />
        </FormControl>
        <ComboboxContent
          anchor="bottom start"
          className="min-w-[400px] z-10"
          ref={containerRef}
        >
          {isLoading ? (
            <p>loading...</p>
          ) : parties.length ? (
            parties.map((party) => (
              <ComboboxItem
                key={party.idx}
                value={party}
                onSelect={() => {
                  field.onChange(party.idx);
                }}
              >
                <div className="flex justify-start gap-2 items-center">
                  <Image
                    src={party?.image ? party?.image : "/img/avatar.png"}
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
                  Rs. {Math.abs(party.balance)}
                </BodySm>
              </ComboboxItem>
            ))
          ) : (
            <p>No Results Found</p>
          )}
          <div ref={endRef}></div>
        </ComboboxContent>
      </Combobox>
    </div>
  );
});
PartiesComboBox.displayName = "PartiesComboBox";
export { PartiesComboBox };
