"use client";
import { EmptyResultState } from "@/components/empty-result-state";
import { TutorialVideoCard } from "@/components/tutorials/tutorial-video-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { SearchInput } from "@/components/ui/input";
import { cn, getYoutubeIdFromEmbedLink, scrollTo } from "@/utils";
import { motion, useScroll, useTransform } from "framer-motion";
import { BodyLg, HeadingLg, HeadingMd } from "@/components/ui/typography";
import { Fragment, useRef, useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { ChevronDown } from "@/components/icons";
import { IFrameWithFallback } from "@/components/iframe";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { axios } from "@/lib/axios";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@uidotdev/usehooks";
function BrowseTutorialsList() {
  const [isActive, SetIsActive] = useState("all-videos");
  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue, 200);
  const scrollRef = useRef(null);
  const { scrollXProgress, scrollX } = useScroll({ container: scrollRef });
  const prevBtnDisplay = useTransform(scrollX, (value) =>
    value ? "inline-flex" : "none"
  );
  const nextBtnDisplay = useTransform(scrollXProgress, (value) =>
    value > 0.98 ? "none" : "inline-flex"
  );
  const tutorialCategories = useQuery({
    queryKey: ["tutorial-categories"],
    queryFn: async function () {
      const response = await axios.get(
        "/support/tutorial-categories/?country=np&language=english&platform=web&page_size=100"
      );
      response.data?.results.unshift({
        idx: "all-videos",
        title: "All Videos",
      });
      return response.data;
    },
  });

  const tutorialsFeatured = useQuery({
    queryKey: ["tutorials-featured"],
    queryFn: async function () {
      const response = await axios.get(
        "/support/tutorials/featured/?country=np&language=english&platform=web"
      );
      return response.data;
    },
  }).data;
  const tutorials = useInfiniteQuery({
    queryKey: ["tutorials", debouncedSearchValue, isActive],
    placeholderData: keepPreviousData,
    queryFn: async function ({ pageParam }) {
      let category = isActive != "all-videos" ? isActive : "";
      const params = new URLSearchParams();
      params.append("search", debouncedSearchValue);
      params.append("page", pageParam);
      params.append("category", category);
      const response = await axios.get(
        "/support/tutorials/?country=np&language=english&platform=web",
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
  let tutorialspages = [];
  tutorials.data?.pages.forEach((element) => {
    tutorialspages.push(element.results);
  });
  const filteredTutorials = tutorialspages.flat();
  return (
    <>
      <header className="flex gap-2 py-8 items-center justify-between flex-wrap">
        <div className="flex gap-2 items-center">
          <HeadingLg>Browse Tutorial Videos</HeadingLg>
        </div>
        <div className="w-full sm:w-[270px]">
          <SearchInput
            size="slim"
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search videos"
          />
        </div>
      </header>

      <div
        className={cn(
          "flex mb-10 relative max-w-[calc(100dvw-50px)]",
          searchValue ? "hidden" : ""
        )}
      >
        <motion.div
          style={{ display: prevBtnDisplay }}
          className={cn(
            "absolute z-10 pointer-events-none inset-y-0 w-[50px] md:w-[117px]  left-0   items-center"
          )}
        >
          <div
            style={{
              background: "var(--scrollbar-left-linear-gradient)",
            }}
            className="absolute inset-0"
          />
          <IconButton
            onClick={() => scrollTo("left", scrollRef, 200)}
            className="relative pointer-events-auto bg-transparent"
            intent="neutralSoft"
            size="2"
            label="tutorials categories button"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              fill="none"
              viewBox="0 0 18 18"
            >
              <g>
                <mask
                  id="mask0_2724_142506"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="currentColor" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_2724_142506)">
                  <path
                    fill="#65636D"
                    d="M8.1 9l2.925 2.925a.711.711 0 01.206.525.711.711 0 01-.206.525.711.711 0 01-.525.206.711.711 0 01-.525-.206l-3.45-3.45a.658.658 0 01-.16-.244A.83.83 0 016.318 9c0-.1.016-.194.047-.282a.658.658 0 01.16-.243l3.45-3.45a.711.711 0 01.525-.207c.212 0 .387.07.525.207a.711.711 0 01.206.525.711.711 0 01-.206.525L8.1 9z"
                  ></path>
                </g>
              </g>
            </svg>
          </IconButton>
        </motion.div>
        {tutorialCategories.data?.results.length ? (
          <div
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto scrollbar-none p-1"
          >
            {tutorialCategories.data?.results.map(({ idx, title }) => (
              <Button
                className="flex-shrink-0"
                onClick={() => SetIsActive(idx)}
                key={idx}
                intent={idx === isActive ? "primary" : "neutralAccent"}
                size="2"
              >
                {title}
              </Button>
            ))}
          </div>
        ) : (
          <>
            {tutorialCategories.isLoading && (
              <div className="flex items-center gap-3 scrollbar-none">
                <Skeleton className="h-9 w-28 rounded-4" />
                <Skeleton className="h-9 w-28 rounded-4" />
                <Skeleton className="h-9 w-28 rounded-4" />
                <Skeleton className="h-9 w-28 rounded-4" />
                <Skeleton className="h-9 w-28 rounded-4" />
                <Skeleton className="h-9 w-28 rounded-4" />
                <Skeleton className="h-9 w-28 rounded-4" />
              </div>
            )}
          </>
        )}

        <motion.div
          style={{ display: nextBtnDisplay }}
          className={cn(
            "z-10 absolute pointer-events-none inset-y-0 w-[50px] md:w-[117px]  right-0  justify-end items-center"
          )}
        >
          <div
            style={{
              background: "var(--scrollbar-right-linear-gradient)",
            }}
            className="absolute inset-0"
          />
          <IconButton
            onClick={() => scrollTo("right", scrollRef, 200)}
            className="relative pointer-events-auto bg-transparent"
            intent="neutralSoft"
            size="2"
            label="tutorials categories button"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              fill="none"
              viewBox="0 0 18 18"
            >
              <g>
                <mask
                  id="mask0_2724_142466"
                  style={{ maskType: "alpha" }}
                  width="18"
                  height="18"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="currentColor" d="M0 0H18V18H0z"></path>
                </mask>
                <g mask="url(#mask0_2724_142466)">
                  <path
                    fill="#65636D"
                    d="M9.45 9L6.525 6.075a.711.711 0 01-.207-.525c0-.213.07-.388.207-.525a.711.711 0 01.525-.207c.212 0 .387.07.525.207l3.45 3.45a.659.659 0 01.159.243.831.831 0 01.047.282c0 .1-.016.193-.047.28a.659.659 0 01-.16.245l-3.45 3.45a.711.711 0 01-.524.206.711.711 0 01-.525-.206.711.711 0 01-.207-.525c0-.213.07-.388.207-.525L9.45 9z"
                  ></path>
                </g>
              </g>
            </svg>
          </IconButton>
        </motion.div>
      </div>
      {isActive === "all-videos" &&
        !searchValue &&
        tutorialsFeatured?.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 mb-10 gap-6">
            {tutorialsFeatured?.map(
              ({ featured_image, video_link, title, idx }) => (
                <TutorialVideoCard
                  key={idx}
                  thumbnail={featured_image}
                  title={title}
                  linkEmbed={getYoutubeIdFromEmbedLink(video_link)}
                />
              )
            )}
          </div>
        )}
      {searchValue && filteredTutorials?.length == 0 ? (
        <div className="mb-10 py-8 text-center">
          <EmptyResultState
            imageSrc="/img/no-result-videos.png"
            title="No Result were Found"
            description=" Please try searching another keywords"
          />
        </div>
      ) : (
        <Fragment>
          {isActive === "all-videos" && !searchValue && (
            <HeadingMd className="pb-4">
              All videos{" "}
              {filteredTutorials?.length > 0 &&
                `(${filteredTutorials?.length})`}
            </HeadingMd>
          )}
          <div className="pb-10">
            {filteredTutorials?.length ? (
              <div
                className={cn(
                  "grid grid-cols-1 gap-6 pb-4",
                  searchValue
                    ? "sm:grid-cols-1 md:grid-cols-1"
                    : "sm:grid-cols-2 md:grid-cols-2"
                )}
              >
                {filteredTutorials?.map(({ idx, title, video_link }) => {
                  let link =
                    "https://www.youtube.com/embed/" +
                    getYoutubeIdFromEmbedLink(video_link);
                  return (
                    <Dialog key={idx}>
                      <DialogTrigger asChild>
                        <div className="flex items-center justify-between border border-border rounded-5 p-4 cursor-pointer">
                          <BodyLg weight={"500"}>{title}</BodyLg>
                          <span className="material-symbols-outlined filled-icon text-primary">
                            play_circle
                          </span>
                        </div>
                      </DialogTrigger>
                      <DialogContent className="video-play-dialog max-w-[1080px] min-h-[604px] bg-transparent border-none shadow-0">
                        {video_link && (
                          <IFrameWithFallback linkEmbed={link} title={title} />
                        )}
                      </DialogContent>
                    </Dialog>
                  );
                })}
              </div>
            ) : (
              <>
                {tutorials.isLoading ? (
                  <div className={cn("grid grid-cols-1 gap-6 sm:grid-cols-2")}>
                    <Skeleton className="h-[61px] w-full rounded-5" />
                    <Skeleton className="h-[61px] w-full rounded-5" />
                    <Skeleton className="h-[61px] w-full rounded-5" />
                    <Skeleton className="h-[61px] w-full rounded-5" />
                  </div>
                ) : (
                  <div>No Results Found</div>
                )}
              </>
            )}
            {tutorials.hasNextPage && (
              <div className="flex items-center justify-center">
                <Button
                  onClick={() => tutorials.fetchNextPage()}
                  intent="outline"
                  iconEnd={ChevronDown}
                >
                  View More Videos
                </Button>
              </div>
            )}
          </div>
        </Fragment>
      )}
    </>
  );
}
export { BrowseTutorialsList };
