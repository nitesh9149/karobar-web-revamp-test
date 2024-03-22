"use client";
import React, { useState } from "react";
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
import { NeedAssistanceSection } from "@/components/need-assistance-section";
import { ContactInformationSection } from "@/components/contact-information-section";
import { FollowUsSection } from "@/components/follow-us-section";
import { ReportIssueSection } from "@/components/help-and-supports/report-issue-section";
import { FeedbackSection } from "@/components/help-and-supports/feedback-section";

export default function HelpAndSupportsPage() {
  const [searchValue, setSearchValue] = useState("");
  return (
    <section className="py-8 px-6">
      <div className="max-w-[900px] mx-auto">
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
        {searchValue && searchValue.length <= 10 ? (
          <div className="mb-10">
            <BodyLg className="pb-4" weight={"500"}>
              {accordionList.length} Results
            </BodyLg>
            <Accordion type="multiple">
              {accordionList.map(({ title, desc, id, video }) => (
                <AccordionItem key={id} value={`item-${id}`}>
                  <AccordionTrigger>
                    <HeadingMd className="py-4">{title}</HeadingMd>
                  </AccordionTrigger>
                  <AccordionContent>
                    <BodyMd
                      className="text-default-secondary pb-4"
                      weight={"400"}
                    >
                      {desc}
                    </BodyMd>
                    {video && (
                      <Button className="!px-0 !py-0" intent="link">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          fill="none"
                          viewBox="0 0 16 16"
                        >
                          <g>
                            <path
                              fill="currentColor"
                              d="M7.1 10.5l3.25-2.083A.47.47 0 0010.583 8a.47.47 0 00-.233-.417L7.1 5.5a.459.459 0 00-.509-.025.47.47 0 00-.258.442v4.166c0 .2.086.348.258.442A.459.459 0 007.1 10.5zm.9 4.167a6.492 6.492 0 01-2.6-.525 6.732 6.732 0 01-2.117-1.425A6.733 6.733 0 011.858 10.6 6.492 6.492 0 011.333 8c0-.922.175-1.789.525-2.6a6.732 6.732 0 011.425-2.117c.6-.6 1.306-1.075 2.117-1.425A6.492 6.492 0 018 1.333c.922 0 1.789.175 2.6.525.81.35 1.516.825 2.116 1.425.6.6 1.075 1.306 1.425 2.117.35.811.525 1.678.525 2.6 0 .922-.175 1.789-.525 2.6a6.733 6.733 0 01-1.425 2.117c-.6.6-1.305 1.075-2.116 1.425a6.492 6.492 0 01-2.6.525z"
                            ></path>
                          </g>
                        </svg>
                        Watch Video
                      </Button>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        ) : searchValue && searchValue.length > 10 ? (
          <div className="mb-10 py-8 text-center">
            <EmptyResultState
              imageSrc="/img/no-result.png"
              title="No Result were Found"
              description=" Please try searching another keywords"
            />
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 grid-cols-1 gap-6 mb-10">
            {cardList.map(({ title, desc, image, id, slug }) => (
              <Link key={id} href={`/help-and-supports/${slug}`}>
                <div
                  key={id}
                  className="border border-soft p-6 rounded-5 hover:bg-secondary hover:border-hover"
                >
                  <Image
                    className="w-[36px] h-[36px] rounded-full"
                    width={36}
                    height={36}
                    src={image}
                    // TODO: alt text is missing
                    alt=""
                  />
                  <HeadingMd className="pt-5 leading-7">{title}</HeadingMd>
                  <BodyMd
                    weight={"400"}
                    className="text-default-secondary leading-6"
                  >
                    {desc}
                  </BodyMd>
                </div>
              </Link>
            ))}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ReportIssueSection />
          <FeedbackSection />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ContactInformationSection />
          <FollowUsSection />
        </div>
      </div>
    </section>
  );
}

const accordionList = [
  {
    id: 1,
    title: "How can i delete transactions?",
    desc: "You can delete transaction by clicking right side of .",
    video: "video_link",
  },
  {
    id: 2,
    title: "How can i edit my transaction?",
    desc: "You can edit transaction by clicking right side of .",
    video: "",
  },
  {
    id: 3,
    title: "How can i edit my transaction?",
    desc: "You can edit transaction by clicking right side of the card. Although your transaction will be deleted permanently.",
    video: "",
  },
];

const cardList = [
  {
    id: 1,
    image:
      "https://karobarproduction.s3.amazonaws.com/media/9807036300/Sajilo%20Bazzar/sample_6_WR27Iqz.jpg",
    title: "General Questions",
    desc: "Know all about karobar app",
    slug: "general-questions",
  },
  {
    id: 2,
    image:
      "https://karobarproduction.s3.amazonaws.com/media/9807036300/Sajilo%20Bazzar/sample_6_WR27Iqz.jpg",
    title: "General Questions",
    desc: "Know all about karobar app",
    slug: "general-questions",
  },
  {
    id: 3,
    image:
      "https://karobarproduction.s3.amazonaws.com/media/9807036300/Sajilo%20Bazzar/sample_6_WR27Iqz.jpg",
    title: "General Questions",
    desc: "Know all about karobar app",
    slug: "general-questions",
  },
  {
    id: 4,
    image:
      "https://karobarproduction.s3.amazonaws.com/media/9807036300/Sajilo%20Bazzar/sample_6_WR27Iqz.jpg",
    title: "General Questions",
    desc: "Know all about karobar app",
    slug: "general-questions",
  },
  {
    id: 5,
    image:
      "https://karobarproduction.s3.amazonaws.com/media/9807036300/Sajilo%20Bazzar/sample_6_WR27Iqz.jpg",
    title: "General Questions",
    desc: "Know all about karobar app",
    slug: "general-questions",
  },
  {
    id: 6,
    image:
      "https://karobarproduction.s3.amazonaws.com/media/9807036300/Sajilo%20Bazzar/sample_6_WR27Iqz.jpg",
    title: "General Questions",
    desc: "Know all about karobar app",
    slug: "general-questions",
  },
];
