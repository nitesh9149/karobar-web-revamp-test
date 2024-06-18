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
import { Skeleton } from "../ui/skeleton";
import { LoadingIndicator } from "../ui/loading-indicator";
import { useFaqs, useFaqsCategories } from "@/query-mutations/support";
import { useDebounce } from "@/hooks/use-debounce";

function FaqCategoriesListSection() {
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
        <HeadingXl>How can we help you</HeadingXl>
        <BodyMd weight={"400"} className="text-default-secondary pb-4 pt-1">
          Just pop your question below to get an answer or browse topics
        </BodyMd>
        <div className="max-w-[350px] mx-auto">
          <SearchInput
            value={searchValue}
            onValueChange={setSearchValue}
            placeholder="Search help topic"
            size="slim"
          />
        </div>
      </header>
      {searchValue && faqs.data ? (
        <div className="mb-10">
          {faqsSearchList.length ? (
            <Fragment>
              <BodyLg className="pb-4 font-medium">
                {faqsCount + " Results"}
              </BodyLg>
              <Accordion type="multiple">
                {faqsSearchList.map(({ question, answer, idx, video_link }) => (
                  <AccordionItem key={idx} value={idx}>
                    <AccordionTrigger>
                      <HeadingMd className="py-4">{question}</HeadingMd>
                    </AccordionTrigger>
                    <AccordionContent>
                      <BodyMd className="text-default-secondary" weight={"400"}>
                        {answer}
                      </BodyMd>
                      {video_link && (
                        <WatchVideoDialog
                          className="mt-4"
                          videoLabel="Watch Video"
                          linkEmbed={getYoutubeIdFromEmbedLink(video_link)}
                          title={question}
                        />
                      )}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
              {faqs.hasNextPage && (
                <div className="flex items-center justify-center">
                  <Button
                    onClick={() => faqs.fetchNextPage()}
                    intent="outline"
                    iconEnd={ChevronDown}
                  >
                    View More Faqs
                  </Button>
                </div>
              )}
            </Fragment>
          ) : (
            <EmptyResultState
              imageSrc="/img/no-result.png"
              title="No Result were Found"
              description=" Please try searching another keywords"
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
                {cardList?.map(({ title, body, icon, idx, platform }) => (
                  <Link
                    key={idx}
                    href={`/help-and-supports/${idx}/?platform=${platform}`}
                  >
                    <div className="border border-soft p-6 rounded-5 hover:bg-secondary hover:border-hover h-full">
                      <Image
                        className="w-[36px] h-[36px] rounded-full object-contain"
                        width={36}
                        height={36}
                        src={icon ? icon : "/img/logo-placeholder.png"}
                        alt={title}
                      />
                      <HeadingMd className="pt-5 leading-7 break-all">
                        {title}
                      </HeadingMd>
                      <BodyMd
                        weight={"400"}
                        className="text-default-secondary leading-6 break-all"
                      >
                        {body}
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
                View More Categories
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
