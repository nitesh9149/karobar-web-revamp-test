import { GreetingCardsRow } from "@/components/business-tools/greeting-cards/greetings-cards-row";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/input";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import Image from "next/image";
import { useState } from "react";

function GreetingCardsPage() {
  const [searchValue, setSearchValue] = useState("");
  return (
    <Page>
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

      {searchValue.length > 10 ? (
        <div className="pt-[100px]">
          <EmptyState />
        </div>
      ) : (
        <div className="pt-8 flex flex-col gap-y-8">
          {greetingCardsCollection.map(({ title, cards }) => (
            <GreetingCardsRow key={title} title={title} cards={cards} />
          ))}
        </div>
      )}
    </Page>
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
const greetingCardsCollection = [
  {
    title: "Gaura Parva 2080",
    cards: [
      {
        id: 1,
        image:
          "https://images.unsplash.com/photo-1612774103836-6f1c15e7d3da?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 2,
        image:
          "https://images.unsplash.com/photo-1534504700761-50a76b48a245?q=80&w=3270&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 3,
        image:
          "https://images.unsplash.com/photo-1569229569803-69384f5efa83?q=80&w=3135&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 4,
        image:
          "https://images.unsplash.com/photo-1671826587732-9a5c700ec1af?q=80&w=3164&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 5,
        image:
          "https://images.unsplash.com/photo-1612774103836-6f1c15e7d3da?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 6,
        image:
          "https://images.unsplash.com/photo-1534504700761-50a76b48a245?q=80&w=3270&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 7,
        image:
          "https://images.unsplash.com/photo-1569229569803-69384f5efa83?q=80&w=3135&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 8,
        image:
          "https://images.unsplash.com/photo-1671826587732-9a5c700ec1af?q=80&w=3164&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
    ],
  },
  {
    title: "Maha Shivaratri",
    cards: [
      {
        id: 1,
        image:
          "https://images.unsplash.com/photo-1612774103836-6f1c15e7d3da?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 2,
        image:
          "https://images.unsplash.com/photo-1534504700761-50a76b48a245?q=80&w=3270&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 3,
        image:
          "https://images.unsplash.com/photo-1569229569803-69384f5efa83?q=80&w=3135&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 4,
        image:
          "https://images.unsplash.com/photo-1671826587732-9a5c700ec1af?q=80&w=3164&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 5,
        image:
          "https://images.unsplash.com/photo-1612774103836-6f1c15e7d3da?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 6,
        image:
          "https://images.unsplash.com/photo-1534504700761-50a76b48a245?q=80&w=3270&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 7,
        image:
          "https://images.unsplash.com/photo-1569229569803-69384f5efa83?q=80&w=3135&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 8,
        image:
          "https://images.unsplash.com/photo-1671826587732-9a5c700ec1af?q=80&w=3164&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
    ],
  },
  {
    title: "Good Morning",
    cards: [
      {
        id: 1,
        image:
          "https://images.unsplash.com/photo-1612774103836-6f1c15e7d3da?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 2,
        image:
          "https://images.unsplash.com/photo-1534504700761-50a76b48a245?q=80&w=3270&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 3,
        image:
          "https://images.unsplash.com/photo-1569229569803-69384f5efa83?q=80&w=3135&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 4,
        image:
          "https://images.unsplash.com/photo-1671826587732-9a5c700ec1af?q=80&w=3164&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 5,
        image:
          "https://images.unsplash.com/photo-1612774103836-6f1c15e7d3da?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 6,
        image:
          "https://images.unsplash.com/photo-1534504700761-50a76b48a245?q=80&w=3270&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 7,
        image:
          "https://images.unsplash.com/photo-1569229569803-69384f5efa83?q=80&w=3135&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
      {
        id: 8,
        image:
          "https://images.unsplash.com/photo-1671826587732-9a5c700ec1af?q=80&w=3164&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      },
    ],
  },
];

DashboardLayoutWrapper(GreetingCardsPage);
export default GreetingCardsPage;
