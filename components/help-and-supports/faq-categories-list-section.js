import React, { Fragment, useState } from "react";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { axios } from "@/lib/axios";
import { useDebounce } from "@uidotdev/usehooks";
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
function FaqCategoriesListSection() {
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue, 200);
  const faqs = useInfiniteQuery({
    queryKey: ["faqs", debouncedSearchValue],
    enabled: debouncedSearchValue ? true : false,
    placeholderData: keepPreviousData,
    queryFn: async function ({ pageParam }) {
      const params = new URLSearchParams();
      params.append("search", debouncedSearchValue);
      params.append("page", pageParam);
      const response = await axios.get(
        "/support/faqs/?country=np&platform=web&language=english",
        { params: params }
      );
      if (response.data.next) {
        let params = new URL(response.data.next).searchParams;
        const urlParams = new URLSearchParams(params);
        const page = urlParams.get("page");
        response.data.nextCursor = page;
      }
      return response.data;
    },
    initialPageParam: 1,
    getNextPageParam: (prevData) => {
      return prevData.nextCursor;
    },
  });
  let faqsPages = [];
  faqs.data?.pages.forEach((element) => {
    faqsPages.push(element.results);
  });
  const faqsSearchList = faqsPages.flat();
  const { data, isLoading } = useQuery({
    queryKey: ["faq-categories"],
    queryFn: async function () {
      const response = await axios.get(
        "/support/faq-categories/?country=np&platform=web&language=english"
      );
      return response.data;
    },
  });
  const cardList = data?.results;
  return (
    <>
      <header className="text-center pb-10">
        <HeadingXl>How can we help you</HeadingXl>
        <BodyMd weight={"400"} className="text-default-secondary pb-4 pt-1">
          Just pop your question below to get an answer or browse topics
        </BodyMd>
        <div className="max-w-[350px] mx-auto">
          <SearchInput
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search help topic"
            size="slim"
          />
        </div>
      </header>
      {searchValue && faqs.data ? (
        <div className="mb-10">
          {faqsSearchList.length ? (
            <Fragment>
              <BodyLg className="pb-4" weight={"500"}>
                {faqsSearchList.length + " Results"}
              </BodyLg>
              <Accordion type="multiple">
                {faqsSearchList.map(({ question, answer, idx, link }) => (
                  <AccordionItem key={idx} value={`item-${idx}`}>
                    <AccordionTrigger>
                      <HeadingMd className="py-4">{question}</HeadingMd>
                    </AccordionTrigger>
                    <AccordionContent>
                      <BodyMd className="text-default-secondary" weight={"400"}>
                        {answer}
                      </BodyMd>
                      {link && (
                        <WatchVideoDialog
                          className="mt-4"
                          videoLabel="Watch Video"
                          linkEmbed={getYoutubeIdFromEmbedLink(link)}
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
                    View More Videos
                  </Button>
                </div>
              )}
            </Fragment>
          ) : (
            <>
              {faqs.isLoading ? (
                <div>Fetching data...</div>
              ) : (
                <EmptyResultState
                  imageSrc="/img/no-result.png"
                  title="No Result were Found"
                  description=" Please try searching another keywords"
                />
              )}
            </>
          )}
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 grid-cols-1 gap-6 mb-10">
          {isLoading ? (
            <>
              <Skeleton className="h-[180px] w-[284px] rounded-5" />
              <Skeleton className="h-[180px] w-[284px] rounded-5" />
              <Skeleton className="h-[180px] w-[284px] rounded-5" />
            </>
          ) : (
            <>
              {cardList?.map(({ title, body, icon, idx }) => (
                <Link key={idx} href={`/help-and-supports/${idx}`}>
                  <div className="border border-soft p-6 rounded-5 hover:bg-secondary hover:border-hover h-full">
                    <Image
                      className="w-[36px] h-[36px] rounded-full object-contain"
                      width={36}
                      height={36}
                      src={icon ? icon : "/img/logo-placeholder.png"}
                      alt={title}
                    />
                    <HeadingMd className="pt-5 leading-7">{title}</HeadingMd>
                    <BodyMd
                      weight={"400"}
                      className="text-default-secondary leading-6"
                    >
                      {body}
                    </BodyMd>
                  </div>
                </Link>
              ))}
            </>
          )}
        </div>
      )}
    </>
  );
}
export { FaqCategoriesListSection };
