import mixpanel from "@/lib/mixpanel";
import { GreetingCardsRow } from "@/features/greeting-cards/components/greetings-cards-row";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page";
import { useDebounce } from "@/hooks/use-debounce";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useGreetingCards } from "../queries-mutations";

function GreetingCardLists() {
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue, 200);

  const { data } = useGreetingCards({
    params: {
      country: "np",
      page_size: 10000,
      search: debouncedSearchValue,
    },
  });

  const greetingCardsCollection = data?.results;
  const allGreetingCards = greetingCardsCollection?.flatMap(
    (card) => card.cards
  );

  useEffect(() => {
    if (debouncedSearchValue) {
      mixpanel.trackSearchGreetingsCard();
    }
  }, [debouncedSearchValue]);

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader title="Browse Greeting Cards" />
        <div className="w-full sm:w-fit">
          <SearchInput
            size="slim"
            value={searchValue}
            onValueChange={setSearchValue}
            placeholder="Search greeting cards"
          />
        </div>
      </header>
      {allGreetingCards?.length == 0 ? (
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
