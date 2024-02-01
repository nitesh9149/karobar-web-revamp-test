"use client";

import React from "react";
import { HeadingLg } from "@/components/ui/typography";
import PartiesCard from "@/components/ui/parties-card";
import AddPartyBtnGroup from "@/components/add-party-btn-group";
import PartySearchWithFilter from "@/components/party-search-with-filter";
import { useTheme } from "next-themes";
import AddPartyForm from "../../../components/parties/add-party-form";

// export const metadata = {
//   title: "Parties",
// };

export default function PartiesPage() {
  const { setTheme } = useTheme();
  return (
    <section className="h-full grid grid-cols-[420px_1fr]">
      <div className="flex flex-col bg-background border-r border-border">
        <div className="px-6 pb-6 pt-7">
          <div className="flex items-center justify-between">
            <HeadingLg>Parties (42)</HeadingLg>
            <AddPartyBtnGroup />
          </div>
          <PartySearchWithFilter />
        </div>
        <ul className="flex-grow">
          {[...Array(10).keys()].map((id) => (
            <PartiesCard key={id} />
          ))}
        </ul>
      </div>
      <div className="bg-background p-6">
        <button
          onClick={() =>
            setTheme((prev) => (prev === "light" ? "dark" : "light"))
          }
        >
          Toggle theme
        </button>
      </div>
    </section>
  );
}
