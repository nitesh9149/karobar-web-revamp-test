import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { CalendarIcon, PlusIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/input";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { BodyMd, BodySm, BodyXs } from "@/components/ui/typography";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useDebounce } from "@/hooks/use-debounce";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useInfiniteNotebook } from "@/query-mutations/notebook";
import { formatBackendDate } from "@/utils";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";

export default function NotebookPage() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);
  const [range, setRange] = useDateRangeFilter();
  const { data, isLoading } = useInfiniteNotebook({
    search: debouncedQuery,
    start_date: formatBackendDate(range?.from),
    end_date: formatBackendDate(range?.to),
  });
  const notebookList = data?.pages.flatMap((page) => page.results);

  const dateFormatter = useDateFormatter();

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
        {notebookList?.length || isLoading ? (
          <ul className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {isLoading
              ? [...Array(8).keys()].map((id) => <NotebookSkeleton key={id} />)
              : notebookList?.map(({ idx, title, body, created_on }) => (
                  <li key={idx}>
                    <Link
                      href={`/business-tools/notebook/edit/${idx}`}
                      className="block p-4 rounded-5 border border-soft"
                    >
                      <BodyMd className="font-medium line-clamp-2">
                        {title}
                      </BodyMd>
                      <BodyXs className="flex items-center gap-x-1.5 mt-2 mb-4">
                        <CalendarIcon />
                        {dateFormatter(created_on)}
                      </BodyXs>
                      <BodySm className="h-[118px] line-clamp-6">{body}</BodySm>
                    </Link>
                  </li>
                ))}
          </ul>
        ) : (
          <NoNotesEmptyView />
        )}
      </div>
    </Page>
  );
}

function NotebookSkeleton() {
  return (
    <li className="flex flex-col gap-4 p-4 rounded-5 border border-soft h-[11rem]">
      <Skeleton className="h-4 rounded-5 w-full" />
      <Skeleton className="h-4 w-1/3 rounded-5 " />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-2.5 w-full rounded-5" />
        <Skeleton className="h-2.5 w-full rounded-5" />
        <Skeleton className="h-2.5 w-full rounded-5" />
      </div>
    </li>
  );
}
function NoNotesEmptyView() {
  return (
    <Empty className="max-w-[356px]">
      <figure className="w-full max-w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>No Notes Found</EmptyTitle>
        <EmptyDescription>
          Please search with different keywords or create new note.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
DashboardLayoutWrapper(NotebookPage);
