import React, { useImperativeHandle, useRef, useState } from "react";
import { GreetingCard } from "./greeting-card";
import { MotionConfig, motion } from "framer-motion";
import { BodyMd, BodyXs, HeadingLg } from "@/components/ui/typography";
import { IconButton } from "@/components/ui/icon-button";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { toPng } from "html-to-image";
import VisuallyHidden from "@/components/ui/visually-hidden";

const SelectGreetingCard = React.forwardRef(({ formValues }, ref) => {
  const [selectedFrame, setSelectedFrame] = useState(1);
  const [toggleKarobarLogoHide, setToggleKarobarLogoHide] = useState(false);
  let [index, setIndex] = useState(0);
  const contentEl = useRef([]);
  useImperativeHandle(ref, () => ({
    downloadCard: () => {
      toPng(contentEl.current[index], { cacheBust: false })
        .then((dataUrl) => {
          const link = document.createElement("a");
          link.download = "greeting-card.png";
          link.href = dataUrl;
          link.click();
        })
        .catch((err) => {});
    },
  }));
  let cards = [
    {
      id: 1,
      image:
        "https://images.unsplash.com/photo-1612774103836-6f1c15e7d3da?q=80&w=3174&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      id: 2,
      image:
        "https://images.unsplash.com/photo-1534504700761-50a76b48a245?q=80&w=3270&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
  ];
  return (
    <div className="w-full border border-soft bg-secondary rounded-6 p-3 sm:p-7">
      <header className="flex justify-between items-center pb-5">
        <HeadingLg>Select Card</HeadingLg>
        <div className="flex">
          <IconButton
            onClick={() => setIndex(index - 1)}
            disabled={index === 0}
            intent="neutralSoft"
            label="Business card icon for left slide"
            className="rounded-tr-none rounded-br-none border-r-[1px] border-soft"
          >
            <ChevronLeft />
          </IconButton>
          <IconButton
            onClick={() => setIndex(index + 1)}
            disabled={!(index + 1 < 2)}
            intent="neutralSoft"
            label="Business card icon for right slide"
            className="rounded-tl-none rounded-bl-none"
          >
            <ChevronRight />
          </IconButton>
        </div>
      </header>
      <MotionConfig transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}>
        <div className="relative w-[calc(80vw+3px)] md:w-[calc(60vw+3px)] lg:w-[calc(38vw+3px)] xl:w-[403px] 2xl:w-[503px] overflow-hidden mb-6 mx-auto">
          <motion.div
            animate={{ x: `-${index * 100}%` }}
            className="flex gap-x-1"
          >
            {cards.map(({ image, id }) => (
              <GreetingCard
                key={id}
                ref={(node) => (contentEl.current[id - 1] = node)}
                frameNumber={selectedFrame}
                hideKarobarLogo={toggleKarobarLogoHide}
                formValues={formValues}
                image={image}
              />
            ))}
          </motion.div>
        </div>
      </MotionConfig>
      <div className="flex justify-between items-center pb-4">
        <HeadingLg>Select Frame</HeadingLg>
        <div>
          <IconButton
            intent="neutralSoft"
            label="Business card icon for left slide"
            className="rounded-tr-none rounded-br-none border-r-[1px] border-soft"
          >
            <ChevronLeft />
          </IconButton>

          <IconButton
            intent="neutralSoft"
            label="Business card icon for right slide"
            className="rounded-tl-none rounded-bl-none"
          >
            <ChevronRight />
          </IconButton>
        </div>
      </div>
      <div className="flex gap-2 sm:gap-3 overflow-x-auto p-1 mb-8 scrollbar-thin">
        {frameOptions.map(({ id, frame }) => (
          <button
            className={cn(
              "rounded-4 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-focus focus-visible:ring-offset-soft",
              selectedFrame == id
                ? "rounded-4 outline-none ring-2 ring-offset-2 ring-focus ring-offset-soft"
                : ""
            )}
            onClick={() => {
              setSelectedFrame(id);
            }}
            key={id}
          >
            {frame}
            <VisuallyHidden>Select Frame</VisuallyHidden>
          </button>
        ))}
      </div>
      <div className="w-full bg-white flex items-center justify-between p-4 rounded-4">
        <BodyMd className="font-medium">Hide Karobar Branding</BodyMd>
        <Switch
          aria-label="Hide or display karobar logo"
          checked={toggleKarobarLogoHide}
          onCheckedChange={setToggleKarobarLogoHide}
        />
      </div>
    </div>
  );
});

const frameOptions = [
  {
    id: 1,
    frame: (
      <div className="w-[63px] sm:w-[73px] aspect-[73/80] border border-soft rounded-4 bg-white flex flex-col items-center justify-center cursor-pointer">
        <span
          className="material-symbols-outlined text-icon-icon"
          style={{ fontSize: "14px" }}
        >
          block
        </span>
        <BodyXs className="text-default font-medium">None</BodyXs>
      </div>
    ),
  },
  {
    id: 2,
    frame: (
      <div className="w-[63px] sm:w-[73px] aspect-[73/80] relative border border-soft rounded-4 bg-white overflow-hidden cursor-pointer">
        <span
          className="absolute left-0 material-symbols-outlined ml-1 mt-1 text-icon-icon"
          style={{ fontSize: "14px" }}
        >
          store
        </span>
        <div className="absolute bottom-0 w-full text-center">
          <p className="text-[#f20b06] text-[4px] pb-0.5 font-medium">
            Business Name
          </p>
          <div
            className="flex justify-between items-center px-1 text-white py-[1px]"
            style={{ backgroundColor: "#f20b06" }}
          >
            <div className="flex justify-center items-center gap-[1px]">
              <span
                className="material-symbols-outlined"
                style={{ fontSize: "3px" }}
              >
                call
              </span>
              <p className="text-white text-[3px]">Phone Number</p>
            </div>
            <div className="flex justify-center items-center gap-[1px]">
              <span
                className="material-symbols-outlined"
                style={{ fontSize: "3px" }}
              >
                location_on
              </span>
              <p className="text-white text-[3px]">Address</p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 3,
    frame: (
      <div className="w-[63px] sm:w-[73px] aspect-[73/80] relative border border-soft rounded-4 bg-white overflow-hidden cursor-pointer">
        <span
          className="absolute left-0 material-symbols-outlined ml-1 mt-1 text-icon-icon"
          style={{ fontSize: "14px" }}
        >
          store
        </span>
        <div className="absolute bottom-0 w-full text-left">
          <div
            className="px-1 text-white py-0.5"
            style={{ backgroundColor: "#f20b06" }}
          >
            <p className="text-white text-[4px] font-medium">Business Name</p>
            <div className="flex items-center gap-x-[1px]">
              <p className="text-white text-[3px] opacity-90">Address</p>
              <span className="text-[3px] -mt-0.5">.</span>
              <p className="text-white text-[3px] opacity-90">Phone Number</p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 4,
    frame: (
      <div className="w-[63px] sm:w-[73px] aspect-[73/80] relative border border-soft rounded-4 bg-white overflow-hidden cursor-pointer">
        <span
          className="absolute left-0 material-symbols-outlined ml-1 mt-1 text-icon-icon"
          style={{ fontSize: "14px" }}
        >
          store
        </span>
        <div className="absolute bottom-0 w-full text-center">
          <p className="text-[#f20b06] text-[4px] font-medium">Business Name</p>
          <div className="flex justify-between items-center px-1 py-0.5">
            <div className="flex justify-center items-center gap-[1px]">
              <span
                className="material-symbols-outlined filled-icon text-[#f20b06]"
                style={{ fontSize: "3px" }}
              >
                call
              </span>
              <p className="text-black text-[3px]">Phone Number</p>
            </div>
            <div className="flex justify-center items-center gap-[1px]">
              <span
                className="material-symbols-outlined filled-icon text-[#f20b06]"
                style={{ fontSize: "3px" }}
              >
                location_on
              </span>
              <p className="text-black text-[3px]">Address</p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
];
SelectGreetingCard.displayName = "SelectGreetingCard";
export { SelectGreetingCard };
