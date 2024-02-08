"use client";
import { EmptyResultState } from "@/components/empty-result-state";
import { TutorialVideoCard } from "@/components/tutorial-video-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { SearchInput } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  BodyLg,
  HeadingLg,
} from "@/components/ui/typography";
import { useState } from "react";
import { NeedAssistanceSection } from "@/components/need-assistance-section";
import { ContactInformationSection } from "@/components/contact-information-section";
import { FollowUsSection } from "@/components/follow-us-section";

export default function Tutorials() {
  const [isActive, SetIsActive] = useState("all-videos");
  const [searchValue, setSearchValue] = useState("");
  const buttonsList = [
    { id: 1, title: "All Videos", value: "all-videos" },
    { id: 2, title: "Get Started", value: "get-started" },
    { id: 3, title: "Transactions", value: "transactions" },
    { id: 4, title: "Inventory", value: "inventory" },
    { id: 5, title: "Invoice", value: "invoice" },
    { id: 6, title: "Sales", value: "sales" },
    { id: 7, title: "Tips & Tricks", value: "tips-tricks" },
    { id: 8, title: "Management", value: "management" },
  ];
  function getId(url) {
    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);

    return match && match[2].length === 11 ? match[2] : null;
  }
  const videosList = [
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
  return (
    <section className="px-6 pb-12">
      <div className="max-w-[900px] mx-auto">
        <header className="flex gap-2 py-8 items-center justify-between flex-wrap">
          <div className="flex gap-2 items-center">
            <HeadingLg>Browse Tutorial Videos</HeadingLg>
          </div>
          <div className="max-w-[270px]">
            <SearchInput
              onChange={(e) => {
                setSearchValue(e.target.value);
              }}
              placeholder="Search videos"
            />
          </div>
        </header>
        <div className="flex gap-3 mb-10">
          {buttonsList.map(({ id, title, value }) => (
            <Button
              onClick={() => SetIsActive(value)}
              key={id}
              intent={value === isActive ? "primary" : "neutralAccent"}
              size="2"
            >
              {title}
            </Button>
          ))}
        </div>
        {isActive === "all-videos" && !searchValue && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 mb-10 gap-6">
            <TutorialVideoCard
              thumbnail="https://karobarproduction.s3.amazonaws.com/media/tutorials/karobar_promotion.png"
              title="How to get started with karobar app? How to get started with karobar app?"
              linkEmbed={
                "https://www.youtube.com/embed/" +
                getId("https://www.youtube.com/watch?v=G6he_-asZag")
              }
            ></TutorialVideoCard>
            <TutorialVideoCard
              thumbnail="https://karobarproduction.s3.amazonaws.com/media/tutorials/H941u0478pM-HD.jpg"
              title="How to get started with karobar app?"
              linkEmbed={
                "https://www.youtube.com/embed/" +
                getId("https://www.youtube.com/watch?v=G6he_-asZag")
              }
            ></TutorialVideoCard>
          </div>
        )}
        {searchValue && searchValue.length >= 10 ? (
          <div className="mb-10 py-8 text-center">
            <EmptyResultState
              imageSrc="/img/no-result-videos.png"
              title="No Result were Found"
              description=" Please try searching another keywords"
            ></EmptyResultState>
          </div>
        ) : (
          <div
            className={cn(
              "grid grid-cols-1 gap-6 pb-10",
              searchValue
                ? "sm:grid-cols-1 md:grid-cols-1"
                : "sm:grid-cols-2 md:grid-cols-2"
            )}
          >
            {videosList.map(({ id, title, linkEmbed }) => (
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
                    frameborder="0"
                    allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  ></iframe>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        )}
        <NeedAssistanceSection />
        <div className="grid lg:grid-cols-2 md:grid-cols-2 sm:grid-cols-1 grid-cols-1 gap-4">
          <ContactInformationSection />
          <FollowUsSection />
        </div>
      </div>
    </section>
  );
}
