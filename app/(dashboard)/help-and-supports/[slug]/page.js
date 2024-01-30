import React from "react";
import { HeadingLg } from "@/components/ui/typography";
import Accordion from "@/components/ui/accordion";
import GoBackButton from "@/components/ui/go-back-button";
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
  const accordion_list = [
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
          <Accordion accordion_list={accordion_list}></Accordion>
        </section>
      </div>
    </section>
  );
}
