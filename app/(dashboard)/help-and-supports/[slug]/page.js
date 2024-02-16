import React from "react";
import { HeadingLg, BodyMd, HeadingMd } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {GoBackButton} from "@/components/ui/go-back-button";
import { notFound } from "next/navigation";
export async function generateMetadata({ params }) {
  if (params.slug != "general-questions") {
    return notFound();
  }
  return {
    title: "General Questions",
    description: "General Questions Description",
  };
}
export default function HelpAndSupportsDetailPage() {
  const accordionList = [
    {
      id: 1,
      title: "What is Karobar app?",
      desc: "Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app.",
      video: "video_link",
    },
    {
      id: 2,
      title: "What is Mero Karobar's refund policy?",
      desc: "Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app. Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app.",
      video: "video_link",
    },
    {
      id: 3,
      title: "What is Mero Karobar's refund policy?",
      desc: "Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app.",
      video: "",
    },
    {
      id: 4,
      title: "How do I cancel my subscription?",
      desc: "Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app. Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app.",
      video: "",
    },
    {
      id: 5,
      title: "Can I cancel my subscription at any time?",
      desc: "Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app.",
      video: "video_link",
    },
    {
      id: 6,
      title: "What is Mero Karobar's subscription model?",
      desc: "Karobar app is a Nepali business app from where one can manage their business accounting & inventory easily from their mobile app.",
      video: "",
    },
  ];
  return (
    <section className="px-6">
      <div className="max-w-[900px] mx-auto">
        <header className="flex py-7 gap-2 items-center">
          <GoBackButton />
          <HeadingLg>General Questions</HeadingLg>
        </header>
        <section>
          <Accordion
            type="single"
            defaultValue={`item-${accordionList[0].id}`}
            collapsible
          >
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
        </section>
      </div>
    </section>
  );
}
