import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { CalendarIcon, PlusIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/input";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { BodyMd, BodySm, BodyXs } from "@/components/ui/typography";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useDebounce } from "@/hooks/use-debounce";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTranslation } from "@/lib/next-i18next";
import { useInfiniteNotebook } from "@/query-mutations/notebook";
import { formatDateToISOWithTime, isCurrentBusinessArchived } from "@/utils";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";

export default function NotebookPage() {
  const containerRef = useRef();
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);
  const [range, setRange] = useDateRangeFilter();
  const dateFormatter = useDateFormatter();

  const { ref, inView } = useInView({
    rootMargin: "0px 0px 200px 0px",
    root: containerRef.current,
  });

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteNotebook({
      search: debouncedQuery,
      page_size: 16,
      start_date: formatDateToISOWithTime(range?.from),
      end_date: formatDateToISOWithTime(range?.to, false),
    });

  const notebookCount = data?.pages?.[0]?.count ?? 0;
  const notebookList = data?.pages.flatMap((page) => page.results);

  const isInitialFetch =
    !debouncedQuery &&
    !isLoading &&
    !notebookList?.length &&
    !range.from &&
    !range.to;

  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);

  const isPermissionCreateNotebook = useStaffPermissionCheck("create_notebook");

  return (
    <Page>
      <PageHeader
        title={`${t("notebook")} ${notebookCount ? "(" + notebookCount + ")" : ""}`}
      >
        {!isInitialFetch && (
          <PageActions className="ml-auto">
            {isPermissionCreateNotebook && !isCurrentBusinessArchived() && (
              <ButtonLink
                size="2"
                iconStart={PlusIcon}
                href="/business-tools/notebook/create"
              >
                {t("createNote")}
              </ButtonLink>
            )}
          </PageActions>
        )}
      </PageHeader>
      {!isInitialFetch ? (
        <div className="space-y-6 pt-6">
          <div className="flex items-center gap-x-3">
            <div className="max-w-96">
              <SearchInput
                size="slim"
                value={query}
                onValueChange={setQuery}
                placeholder={`${t("searchNotes")}...`}
              />
            </div>
            <DateRangeFilter selected={range} onSelect={setRange} />
          </div>
          {notebookList?.length || isLoading ? (
            <section
              ref={containerRef}
              className="h-[calc(100vh-232px)] scrollbar-thin overflow-y-auto"
            >
              <ul className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {isLoading
                  ? [...Array(16).keys()].map((id) => (
                      <NotebookSkeleton key={id} />
                    ))
                  : notebookList?.map(
                      ({ idx, title, description, modified_on }) => (
                        <li key={idx} className="h-full">
                          <Link
                            href={`/business-tools/notebook/edit/${idx}`}
                            className="block p-4 rounded-5 h-full border border-border"
                          >
                            <BodyMd className="font-medium line-clamp-2">
                              {title || description}
                            </BodyMd>
                            <BodyXs className="flex items-center gap-x-1.5 mt-2 mb-4">
                              <CalendarIcon />
                              {dateFormatter(modified_on)}
                            </BodyXs>
                            <BodySm className="h-[118px] line-clamp-6">
                              {description || t("noText")}
                            </BodySm>
                          </Link>
                        </li>
                      ),
                    )}
                {isFetchingNextPage && (
                  <>
                    <NotebookSkeleton />
                    <NotebookSkeleton />
                    <NotebookSkeleton />
                    <NotebookSkeleton />
                  </>
                )}
              </ul>
              <div ref={ref} />
            </section>
          ) : (
            <NoNotesEmptyView />
          )}
        </div>
      ) : (
        <div className="py-10">
          <InitialEmptyNotesState />
        </div>
      )}
    </Page>
  );
}

function NotebookSkeleton() {
  return (
    <li className="flex flex-col gap-4 p-4 rounded-5 border border-soft h-[14rem]">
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
  const { t } = useTranslation();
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
        <EmptyTitle>{t("noNotesFound")}</EmptyTitle>
        <EmptyDescription>
          {t("trySearchWithDiffKeywordOrCreateNote")}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

function InitialEmptyNotesState() {
  const { t } = useTranslation();
  const isPermissionCreateNotebook = useStaffPermissionCheck("create_notebook");

  return (
    <section className="h-full grid place-content-center pt-20">
      <Empty className="max-w-[450px]">
        <div className="m-auto pb-6 flex justify-center">
          <Image
            className="w-[200px] h-[222px] object-contain"
            src="/img/empty-gallery.png"
            width={200}
            height={222}
            alt="empty gallery image"
          />
        </div>
        <EmptyHeader>
          <EmptyTitle className="font-semibold">
            {t("noNotesHereYet")}!
          </EmptyTitle>
          <EmptyDescription>
            {t("keepTrackOfYourIdeasInOnePlace")}
          </EmptyDescription>
        </EmptyHeader>
        {!isCurrentBusinessArchived() && (
          <EmptyFooter>
            {isPermissionCreateNotebook && (
              <ButtonLink
                iconStart={AddNotesIcon}
                href="/business-tools/notebook/create"
              >
                {t("createYourFirstNotes")}
              </ButtonLink>
            )}
          </EmptyFooter>
        )}
      </Empty>
    </section>
  );
}

const AddNotesIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="13"
    height="14"
    fill="none"
    viewBox="0 0 13 14"
  >
    <path
      fill="#fff"
      d="M9.705 10.333v1.372q0 .118.089.207a.283.283 0 0 0 .413 0 .28.28 0 0 0 .088-.207v-1.372h1.372q.117 0 .206-.088a.283.283 0 0 0 0-.413.28.28 0 0 0-.206-.088h-1.372V8.372a.28.28 0 0 0-.089-.207.28.28 0 0 0-.206-.088.28.28 0 0 0-.206.088.28.28 0 0 0-.089.207v1.372H8.333a.28.28 0 0 0-.206.088.283.283 0 0 0 0 .413.28.28 0 0 0 .206.088zm-8.167 1.334a1.16 1.16 0 0 1-.85-.354 1.16 1.16 0 0 1-.355-.852V1.54q0-.498.354-.852a1.16 1.16 0 0 1 .851-.354h8.923q.498 0 .852.354t.354.852V4.91q0 .212-.144.357a.48.48 0 0 1-.357.143.48.48 0 0 1-.356-.143.48.48 0 0 1-.143-.357V1.54a.2.2 0 0 0-.065-.141.2.2 0 0 0-.14-.065H1.537a.2.2 0 0 0-.14.065.2.2 0 0 0-.065.14v8.924q0 .076.064.14.065.065.141.065H4.91q.213 0 .356.143a.48.48 0 0 1 .144.357q0 .212-.144.356a.48.48 0 0 1-.356.144zm-.205-1V1.333 5.46v-.05zm1.5-2.077q0 .213.144.356a.48.48 0 0 0 .356.144h1.678q.212 0 .357-.144a.48.48 0 0 0 .143-.356.48.48 0 0 0-.143-.357.49.49 0 0 0-.357-.143H3.333a.48.48 0 0 0-.356.144.48.48 0 0 0-.144.356m0-2.59q0 .213.144.356a.48.48 0 0 0 .356.144H7.16q.213 0 .356-.144A.48.48 0 0 0 7.66 6a.48.48 0 0 0-.144-.356.48.48 0 0 0-.356-.144H3.333a.48.48 0 0 0-.356.144.48.48 0 0 0-.144.356m0-2.59q0 .212.144.357a.48.48 0 0 0 .356.143h5.334q.212 0 .356-.143a.48.48 0 0 0 .144-.357.48.48 0 0 0-.144-.356.48.48 0 0 0-.356-.144H3.333a.48.48 0 0 0-.356.144.48.48 0 0 0-.144.357M10 13.04q-1.249 0-2.124-.876A2.9 2.9 0 0 1 7 10.039q0-1.25.876-2.125A2.9 2.9 0 0 1 10 7.04q1.248 0 2.124.875Q13 8.79 13 10.04q0 1.248-.876 2.124a2.9 2.9 0 0 1-2.124.876"
    ></path>
  </svg>
);

DashboardLayoutWrapper(NotebookPage);
