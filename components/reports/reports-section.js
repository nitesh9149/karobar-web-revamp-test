"use client";
import React, { useState } from "react";
import { BodyMd, BodySm, HeadingSm } from "../ui/typography";
import Link from "next/link";
import { PageActions, PageHeader } from "../ui/page";
import { SearchInput } from "../ui/input";
import { PageNotSelectedState } from "../page-not-selected-state";

const filterCards = (reportCards, searchValue) => {
  console.log("reports", reportCards, searchValue);
  const results = [];
  reportCards?.forEach((report) => {
    report?.cards.forEach((card) => {
      if (card.value.toLowerCase().includes(searchValue.toLowerCase())) {
        results.push(report);
      }
    });
  });
  return results;
};

export const ReportsSection = () => {
  const [searchValue, setSearchValue] = useState("");
  const filteredCards = filterCards(reportCards, searchValue);

  return (
    <>
      <section className="pb-6 flex items-center">
        <PageHeader title="Browse Various Reports" />
        <PageActions>
          <SearchInput
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="slim"
            placeholder="Search reports..."
            className="sm:max-w-[270px]"
          />
        </PageActions>
      </section>
      <section className="hidden space-y-8 h-full">
        {filteredCards.map((item) => {
          return (
            <div key={item.title}>
              <HeadingSm className="text-default-secondary pb-3">
                {item.title}
              </HeadingSm>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {item.cards.map((card) => {
                  return (
                    <Link
                      key={card.value}
                      href="/"
                      className="space-y-2 bg-background p-4 rounded-5 border border-soft"
                    >
                      <BodyMd weight="500">{card.label}</BodyMd>
                      <BodySm>{card.description}</BodySm>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
      <PageNotSelectedState
        title="No Report Found!"
        description="Please search different report name."
      />
    </>
  );
};

const reportCards = [
  {
    title: "Transaction Report",
    cards: [
      {
        label: "Sales",
        value: "sales",
        description: "Sales trends, top products & customers",
      },
      {
        label: "Purchase",
        value: "purchase",
        description: "Sales trends, top products & customers",
      },
    ],
  },
  {
    title: "Party Report",
    cards: [
      {
        label: "Party Statement",
        value: "partyStatement",
        description: "Sales trends, top products & customers",
      },
      {
        label: "All Party Report",
        value: "allPartyReport",
        description: "Sales trends, top products & customers",
      },
    ],
  },
];
