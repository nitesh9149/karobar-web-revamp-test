import React, { Fragment, useState } from "react";
import { WatchVideoDialog } from "@/components/watch-video-dialog";
import { getYoutubeIdFromEmbedLink } from "@/utils";
import { ChevronDown } from "@/components/icons";
import Link from "next/link";
import {
  BodyLg,
  BodyMd,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { SearchInput } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { EmptyResultState } from "@/components/empty-result-state";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingIndicator } from "@/components/ui/loading-indicator";
import {
  useFaqs,
  useFaqsCategories,
} from "@/features/support/queries-mutations";
import { useDebounce } from "@/hooks/use-debounce";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";

function FaqCategoriesListSection() {
  const { t } = useTranslation();
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue, 200);

  const faqs = useFaqs({ search: debouncedSearchValue, page_size: 6 });
  const faqsCount = faqs?.data?.pages?.[0]?.count ?? 0;
  const faqsSearchList =
    faqs?.data?.pages.flatMap((page) => page.results) || [];

  const { data, isLoading, hasNextPage, fetchNextPage } = useFaqsCategories({
    page_size: 9,
  });

  const cardList = data?.pages.flatMap((page) => page.results) || [];
  return (
    <>
      <header className="text-center pb-10">
        <HeadingXl>{t("getHelpAndSupport")}</HeadingXl>
        <BodyMd className="text-default-secondary pb-4 pt-1 font-normal">
          {t("questionsWhichHelpYou")}
        </BodyMd>
        <div className="max-w-[350px] mx-auto">
          <SearchInput
            size="slim"
            value={searchValue}
            onValueChange={setSearchValue}
            placeholder="searchHelpTopic"
          />
        </div>
      </header>
      {searchValue && faqs.data ? (
        <div className="mb-10">
          {faqsSearchList.length ? (
            <Fragment>
              <BodyLg className="pb-4 font-medium">
                {faqsCount + " " + t("results")}
              </BodyLg>
              <Accordion type="multiple">
                {faqsSearchList.map(
                  ({ question, answer, idx, video_link, translation }) => (
                    <AccordionItem key={idx} value={idx}>
                      <AccordionTrigger>
                        <HeadingMd className="py-4 font-medium">
                          {translation?.question || question}
                        </HeadingMd>
                      </AccordionTrigger>
                      <AccordionContent>
                        <BodyMd className="text-default-secondary font-normal whitespace-pre-line">
                          {translation?.answer || answer}
                        </BodyMd>
                        {video_link && (
                          <WatchVideoDialog
                            className="mt-2"
                            title={question}
                            videoLabel="watchVideo"
                            linkEmbed={getYoutubeIdFromEmbedLink(video_link)}
                          />
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  ),
                )}
              </Accordion>
              {faqs.hasNextPage && (
                <div className="flex items-center justify-center">
                  <Button
                    onClick={() => faqs.fetchNextPage()}
                    intent="outline"
                    iconEnd={ChevronDown}
                  >
                    {t("viewMoreFaqs")}
                  </Button>
                </div>
              )}
            </Fragment>
          ) : (
            <EmptyResultState
              imageSrc="/img/no-result.png"
              title="noResultsFound"
              description="trySearchingForOtherKeywords"
            />
          )}
        </div>
      ) : (
        <Fragment>
          <div className="grid lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 grid-cols-1 gap-6 mb-10">
            {isLoading ? (
              <>
                <Skeleton className="h-[180px] w-[284px] rounded-5" />
                <Skeleton className="h-[180px] w-[284px] rounded-5" />
                <Skeleton className="h-[180px] w-[284px] rounded-5" />
              </>
            ) : (
              <>
                {cardList?.map(({ title, body, icon, idx, translation }) => (
                  <Link
                    key={idx}
                    href={`/help-and-supports/${idx}`}
                    onClick={() => {
                      mixpanel.trackViewFaqCategory(idx);
                    }}
                  >
                    <div className="border border-soft p-6 rounded-5 hover:bg-secondary hover:border-hover h-full">
                      <Image
                        className="w-[36px] h-[36px] object-contain"
                        width={36}
                        height={36}
                        src={icon ? icon : "/img/logo-placeholder.png"}
                        alt={translation?.title || title}
                      />
                      <HeadingMd className="pt-5 leading-7">
                        {translation?.title || title}
                      </HeadingMd>
                      <BodyMd className="text-default-secondary leading-6 font-normal">
                        {translation?.body || body}
                      </BodyMd>
                    </div>
                  </Link>
                ))}
              </>
            )}
          </div>
          {hasNextPage && (
            <div className="flex items-center justify-center w-full -mt-4 mb-10">
              <Button
                onClick={() => fetchNextPage()}
                intent="outline"
                iconEnd={ChevronDown}
              >
                {t("viewMoreCategories")}
              </Button>
            </div>
          )}
        </Fragment>
      )}
      <LoadingIndicator loading={faqs?.isRefetching} />
    </>
  );
}
export { FaqCategoriesListSection };
