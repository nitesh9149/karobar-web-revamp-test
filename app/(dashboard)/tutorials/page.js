"use client";
import { EmptyResultState } from "@/components/empty-result-state";
import { TutorialVideoCard } from "@/components/tutorials/tutorial-video-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { SearchInput } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { motion, useScroll, useTransform } from "framer-motion";
import { BodyLg, HeadingLg, HeadingMd } from "@/components/ui/typography";
import { Fragment, useRef, useState } from "react";
import { NeedAssistanceSection } from "@/components/need-assistance-section";
import { ContactInformationSection } from "@/components/contact-information-section";
import { FollowUsSection } from "@/components/follow-us-section";
import { IconButton } from "@/components/ui/icon-button";
import { ChevronDown } from "@/components/icons";

export default function Tutorials() {
  const [isActive, SetIsActive] = useState("all-videos");
  const [searchValue, setSearchValue] = useState("");
  let videosList = [
    {
      id: 1,
      title: "How to Use Karobar App?",
      link: "https://www.youtube.com/watch?v=G6he_-asZag",
      linkEmbed:
        "https://www.youtube.com/embed/" +
        getId("https://www.youtube.com/watch?v=G6he_-asZag"),
    },
    {
      id: 2,
      title: "How to import Parties in Karobar?",
      link: "https://www.youtube.com/watch?v=GK66jfthQF8",
      linkEmbed:
        "https://www.youtube.com/embed/" +
        getId("https://www.youtube.com/watch?v=GK66jfthQF8"),
    },
    {
      id: 3,
      title: "How to Use Karobar App?",
      link: "https://www.youtube.com/watch?v=G6he_-asZag",
      linkEmbed:
        "https://www.youtube.com/embed/" +
        getId("https://www.youtube.com/watch?v=G6he_-asZag"),
    },
    {
      id: 4,
      title: "How to import Parties in Karobar?",
      link: "https://www.youtube.com/watch?v=GK66jfthQF8",
      linkEmbed:
        "https://www.youtube.com/embed/" +
        getId("https://www.youtube.com/watch?v=GK66jfthQF8"),
    },
  ];
  const [videos, setVideos] = useState(videosList);
  const [isNextVideos, setIsNextVideos] = useState(true);
  const scrollRef = useRef(null);
  const { scrollXProgress, scrollX } = useScroll({ container: scrollRef });
  const prevBtnDisplay = useTransform(scrollX, (value) =>
    value ? "inline-flex" : "none"
  );
  const nextBtnDisplay = useTransform(scrollXProgress, (value) =>
    value > 0.98 ? "none" : "inline-flex"
  );
  const buttonsList = [
    { id: 1, title: "All Videos", value: "all-videos" },
    { id: 2, title: "Get Started", value: "get-started" },
    { id: 3, title: "Transactions", value: "transactions" },
    { id: 4, title: "Inventory", value: "inventory" },
    { id: 5, title: "Invoice", value: "invoice" },
    { id: 6, title: "Sales", value: "sales" },
    { id: 7, title: "Tips & Tricks", value: "tips-tricks" },
    { id: 8, title: "Management", value: "management" },
    { id: 9, title: "Inventory", value: "inventory2" },
    { id: 10, title: "Invoice", value: "invoice2" },
    { id: 11, title: "Sales", value: "sales2" },
    { id: 12, title: "Tips & Tricks", value: "tips-tricks2" },
    { id: 13, title: "Management", value: "management2" },
  ];
  function scrollTo(position) {
    const element = scrollRef.current;
    const scrollLeft = element.scrollLeft;
    const scrollAmount = 200;
    const direction = position == "left" ? -1 : 1;
    element.scrollTo({
      top: 0,
      left: scrollLeft + direction * scrollAmount,
      behavior: "smooth",
    });
  }
  function getId(url) {
    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);

    return match && match[2].length === 11 ? match[2] : null;
  }
  function addVideos() {
    let moreVideos = [
      {
        id: 5,
        title: "How to Use Karobar App?",
        link: "https://www.youtube.com/watch?v=G6he_-asZag",
        linkEmbed:
          "https://www.youtube.com/embed/" +
          getId("https://www.youtube.com/watch?v=G6he_-asZag"),
      },
      {
        id: 6,
        title: "How to Use Karobar App?",
        link: "https://www.youtube.com/watch?v=G6he_-asZag",
        linkEmbed:
          "https://www.youtube.com/embed/" +
          getId("https://www.youtube.com/watch?v=G6he_-asZag"),
      },
    ];
    videosList.push(...moreVideos);
    setVideos(videosList);
    setIsNextVideos(false);
  }
  return (
    <section className="px-6 pb-12">
      <div className="max-w-[900px] mx-auto">
        <header className="flex gap-2 py-8 items-center justify-between flex-wrap">
          <div className="flex gap-2 items-center">
            <HeadingLg>Browse Tutorial Videos</HeadingLg>
          </div>
          <div className="max-w-[270px]">
            <SearchInput
              className="h-9"
              onChange={(e) => {
                setSearchValue(e.target.value);
              }}
              placeholder="Search videos"
            />
          </div>
        </header>
        {!searchValue && (
          <div className="flex mb-10 relative max-w-[calc(100dvw-70px)]">
            <motion.div
              style={{ display: prevBtnDisplay }}
              className={cn(
                "absolute z-10 pointer-events-none inset-y-0 w-[50px] md:w-[117px]  left-0   items-center"
              )}
            >
              <div
                style={{
                  background: "var(--linear-gradient-left)",
                }}
                className="absolute inset-0"
              />
              <IconButton
                onClick={() => scrollTo("left")}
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
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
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

            <div
              ref={scrollRef}
              className="flex gap-3 overflow-x-auto scrollbar-none p-1"
            >
              {buttonsList.map(({ id, title, value }) => (
                <Button
                  className="flex-shrink-0"
                  onClick={() => SetIsActive(value)}
                  key={id}
                  intent={value === isActive ? "primary" : "neutralAccent"}
                  size="2"
                >
                  {title}
                </Button>
              ))}
            </div>
            <motion.div
              style={{ display: nextBtnDisplay }}
              className={cn(
                "z-10 absolute pointer-events-none inset-y-0 w-[50px] md:w-[117px]  right-0  justify-end items-center"
              )}
            >
              <div
                style={{
                  background: "var(--linear-gradient-right)",
                }}
                className="absolute inset-0"
              />
              <IconButton
                onClick={() => scrollTo("right")}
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
                      <path fill="#D9D9D9" d="M0 0H18V18H0z"></path>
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
        )}
        {isActive === "all-videos" && !searchValue && (
          <div className="grid grid-cols-1 sm:grid-cols-2 mb-10 gap-6">
            <TutorialVideoCard
              thumbnail="https://karobarproduction.s3.amazonaws.com/media/tutorials/karobar_promotion.png"
              title="How to get started with karobar app? How to get started with karobar app?"
              linkEmbed={
                "https://www.youtube.com/embed/" +
                getId("https://www.youtube.com/watch?v=G6he_-asZag")
              }
            />
            <TutorialVideoCard
              thumbnail="https://karobarproduction.s3.amazonaws.com/media/tutorials/H941u0478pM-HD.jpg"
              title="How to get started with karobar app?"
              linkEmbed={
                "https://www.youtube.com/embed/" +
                getId("https://www.youtube.com/watch?v=G6he_-asZag")
              }
            />
          </div>
        )}
        {searchValue && searchValue.length >= 10 ? (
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
                All videos ({videos.length})
              </HeadingMd>
            )}
            <div className="pb-10">
              <div
                className={cn(
                  "grid grid-cols-1 gap-6 pb-4",
                  searchValue
                    ? "sm:grid-cols-1 md:grid-cols-1"
                    : "sm:grid-cols-2 md:grid-cols-2"
                )}
              >
                {videos.map(({ id, title, linkEmbed }) => (
                  <Dialog key={id}>
                    <DialogTrigger asChild>
                      <div className="flex items-center justify-between border border-border rounded-5 p-4 cursor-pointer">
                        <BodyLg weight={"500"}>{title}</BodyLg>
                        <span className="material-symbols-outlined text-primary">
                          play_circle
                        </span>
                      </div>
                    </DialogTrigger>
                    <DialogContent className="video-play-dialog max-w-[1080px] min-h-[604px] bg-transparent border-none shadow-0">
                      <iframe
                        className="w-full h-[604px] mt-8 rounded-5"
                        src={linkEmbed}
                        title={title}
                        allowFullScreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      ></iframe>
                    </DialogContent>
                  </Dialog>
                ))}
              </div>
              {isNextVideos && (
                <div className="flex items-center justify-center">
                  <Button
                    onClick={addVideos}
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
        <NeedAssistanceSection />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ContactInformationSection />
          <FollowUsSection />
        </div>
      </div>
    </section>
  );
}
