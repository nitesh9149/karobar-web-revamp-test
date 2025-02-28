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
import { useState } from "react";
import { useGreetingCards } from "../queries-mutations";
import { debounceMixpanelTracking } from "@/utils";
import { useTranslation } from "next-i18next";

const debouncedTrackSearchGreetingsCard = debounceMixpanelTracking(
  ({ value }) => {
    if (value) {
      mixpanel.trackSearchGreetingsCard();
    }
  },
);

function GreetingCardLists() {
  const { t } = useTranslation();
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
    (card) => card.cards,
  );

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader title={t("browseGreetingCards")} />
        <div className="w-full sm:w-fit">
          <SearchInput
            size="slim"
            value={searchValue}
            placeholder={t("searchGreetingCards")}
            onValueChange={(value) => {
              setSearchValue(value);
              debouncedTrackSearchGreetingsCard({ value });
            }}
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
              ),
          )}
        </div>
      )}
    </>
  );
}

function EmptyState() {
  const { t } = useTranslation();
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
          <EmptyTitle>{t("noCardFound")}</EmptyTitle>
          <EmptyDescription>{t("searchDiffCardsName")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

export { GreetingCardLists };
