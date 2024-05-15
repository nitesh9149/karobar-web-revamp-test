import { GreetingCardsRow } from "@/components/business-tools/greeting-cards/greetings-cards-row";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/input";
import { PageActions, PageHeader } from "@/components/ui/page";
import { authAxios } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDebounce } from "@uidotdev/usehooks";
import Image from "next/image";
import { useState } from "react";

function GreetingCardLists() {
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue, 200);
  const { data } = useQuery({
    queryKey: ["greeting-card-categories", debouncedSearchValue],
    placeholderData: keepPreviousData,
    queryFn: async function () {
      const response = await authAxios.get(
        "/engagements/greeting-card-categories/?country=np&page_size=10000&search=" +
          debouncedSearchValue
      );
      return response.data;
    },
  });
  const greetingCardsCollection = data?.results;
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader title="Browse Greeting Cards" />
        <PageActions className="w-full sm:w-fit ml-0 sm:ml-auto">
          <SearchInput
            value={searchValue}
            onValueChange={setSearchValue}
            size="slim"
            placeholder="Search greeting cards"
          />
        </PageActions>
      </header>
      {greetingCardsCollection?.length == 0 ? (
        <div className="pt-[100px]">
          <EmptyState />
        </div>
      ) : (
        <div className="pt-8 flex flex-col gap-y-8">
          {greetingCardsCollection?.map(
            ({ title, cards, idx }) =>
              cards.length > 0 && (
                <GreetingCardsRow
                  key={idx}
                  categoryIdx={idx}
                  title={title}
                  cards={cards}
                />
              )
          )}
        </div>
      )}
    </>
  );
}
function EmptyState() {
  return (
    <div className="h-full grid place-content-center">
      <Empty>
        <figure className="w-[226px] aspect-square  mx-auto relative">
          <Image
            fill
            className="object-cover"
            src="/img/empty-list.webp"
            alt="Image for Empty List"
          />
        </figure>
        <EmptyHeader>
          <EmptyTitle>No Card Found</EmptyTitle>
          <EmptyDescription>
            Please search different cards name.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}
export { GreetingCardLists };
