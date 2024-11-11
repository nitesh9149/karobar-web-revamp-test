import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { CalendarIcon, PlusIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/input";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { BodyMd, BodySm, BodyXs } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import Link from "next/link";
import React, { useState } from "react";

export default function NotebookPage() {
  const [query, setQuery] = useState("");
  const [range, setRange] = useDateRangeFilter();

  return (
    <Page>
      <PageHeader title="Notebook">
        <PageActions className="ml-auto">
          <ButtonLink
            size="2"
            iconStart={PlusIcon}
            href="/business-tools/notebook/create"
          >
            Create Note
          </ButtonLink>
        </PageActions>
      </PageHeader>

      <div className="space-y-6 py-8">
        <div className="flex items-center gap-x-3">
          <div className="max-w-96">
            <SearchInput
              size="slim"
              value={query}
              onValueChange={setQuery}
              placeholder="Search notes..."
            />
          </div>
          <DateRangeFilter selected={range} onSelect={setRange} />
        </div>
        <ul className="grid gap-4 grid-cols-[repeat(auto-fit,_minmax(270px,_1fr))]">
          {[...Array(20).keys()].map((id) => (
            <li key={id}>
              <Link
                href={`/business-tools/notebook/edit/${id + 1}`}
                className="block p-4 rounded-5 border border-soft"
              >
                <BodyMd className="font-medium line-clamp-2">
                  Business Meeting with ABC Enterprises
                </BodyMd>
                <BodyXs className="flex items-center gap-x-1.5 mt-2 mb-4">
                  <CalendarIcon />
                  20 Oct, 2024
                </BodyXs>
                <BodySm className="h-[118px] line-clamp-6">
                  To boost sales during the upcoming holiday season, we will
                  launch a targeted marketing campaign starting in November. The
                  focus will be on promoting discounts for high-demand products
                  and offering special bundles for returning customers. The goal
                  is to increase customer retention and acquire new leads
                  through digital ads and social media. I’ll need to coordinate
                  with the design team to create eye-catching visuals and
                  prepare a content calendar by the end of the month.
                </BodySm>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(NotebookPage);
