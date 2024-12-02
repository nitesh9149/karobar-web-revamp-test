"use client";
import { EmptyResultState } from "@/components/empty-result-state";
import { ButtonWithLoader } from "@/components/ui/button";
import {
  Dialog,
  DialogContentBasic,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SearchInput } from "@/components/ui/input";
import { cn, getYoutubeIdFromEmbedLink } from "@/utils";
import { BodyLg, HeadingLg, HeadingMd } from "@/components/ui/typography";
import { Fragment, useState } from "react";
import { ChevronDown } from "@/components/icons";
import { IFrameWithFallback } from "@/components/iframe";
import { Skeleton } from "@/components/ui/skeleton";
import { TutorialsCategoryList } from "./tutorials-category-list";
import { FeaturedTutorials } from "./featured-tutorials";
import { LoadingIndicator } from "@/components/ui/loading-indicator";
import { useDebounce } from "@/hooks/use-debounce";
import { useTutorials } from "@/features/support/queries-mutations";
import mixpanel from "@/lib/mixpanel";
function BrowseTutorialsList() {
  const [isActiveCategory, SetIsActiveCategory] = useState("all-videos");
  const [searchValue, setSearchValue] = useState("");

  const debouncedSearchValue = useDebounce(searchValue, 200);

  let category = isActiveCategory != "all-videos" ? isActiveCategory : "";

  const tutorials = useTutorials({
    search: debouncedSearchValue,
    page_size: 6,
    category: category,
  });
  const tutorialsCount = tutorials?.data?.pages?.[0]?.count ?? 0;
  const filteredTutorials =
    tutorials?.data?.pages.flatMap((page) => page.results) || [];
  return (
    <>
      <header className="flex gap-2 py-8 items-center justify-between flex-wrap">
        <div className="flex gap-2 items-center">
          <HeadingLg>Browse Tutorial Videos</HeadingLg>
        </div>
        <div className="w-full sm:w-[270px]">
          <SearchInput
            size="slim"
            value={searchValue}
            onValueChange={setSearchValue}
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
        <TutorialsCategoryList
          isActiveCategory={isActiveCategory}
          SetIsActiveCategory={SetIsActiveCategory}
        />
      </div>
      {isActiveCategory === "all-videos" && !searchValue && (
        <FeaturedTutorials />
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
          {isActiveCategory === "all-videos" && !searchValue && (
            <HeadingMd className="pb-4">
              All videos {tutorialsCount > 0 && `(${tutorialsCount})`}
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
                        <div
                          className="flex items-center justify-between border border-border rounded-5 p-4 cursor-pointer"
                          onClick={() => {
                            if (video_link && title) {
                              mixpanel.trackWatchTutorialVideo({
                                title,
                                link: video_link,
                              });
                            }
                          }}
                        >
                          <BodyLg className="font-medium">{title}</BodyLg>
                          <span className="material-symbols-outlined filled-icon text-primary">
                            play_circle
                          </span>
                        </div>
                      </DialogTrigger>
                      {video_link && (
                        <DialogContentBasic className="video-play-dialog max-w-[1080px] min-h-[604px] bg-transparent border-none shadow-0">
                          <IFrameWithFallback linkEmbed={link} title={title} />
                        </DialogContentBasic>
                      )}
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
                  <div className="mb-10 py-8 text-center">
                    <EmptyResultState
                      imageSrc="/img/no-result-videos.png"
                      title="No Result were Found"
                      description=" Please try searching another keywords"
                    />
                  </div>
                )}
              </>
            )}
            {tutorials.hasNextPage && (
              <div className="flex items-center justify-center">
                <ButtonWithLoader
                  disabledAndLoading={tutorials?.isFetching}
                  onClick={() => tutorials.fetchNextPage()}
                  intent="outline"
                  iconEnd={ChevronDown}
                >
                  View More Videos
                </ButtonWithLoader>
              </div>
            )}
          </div>
        </Fragment>
      )}
      <LoadingIndicator loading={tutorials?.isRefetching} />
    </>
  );
}
export { BrowseTutorialsList };
