"use client";
import { ChevronLeft, ChevronRight, DownloadIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { HeadingLg } from "@/components/ui/typography";
import {
  BusinessCardStandard,
  BusinessCardStandardSmall,
} from "./business-card-standard";
import { cn } from "@/lib/utils";
import { motion, MotionConfig, useScroll } from "framer-motion";
import React, { Fragment, useEffect, useRef, useState } from "react";
import {
  BusinessCardSimple,
  BusinessCardSimpleSmall,
} from "./business-card-simple";
import { toPng } from "html-to-image";
import { Button } from "@/components/ui/button";
import { scrollTo } from "@/lib/horizontal-scroll-to";

const SelectBusinessCard = ({ formValues }) => {
  const [isColor, setIsColor] = useState("#3AB98D");
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(false);
  const scrollRef = useRef(null);
  const { scrollXProgress } = useScroll({ container: scrollRef });
  useEffect(() => {
    return scrollXProgress.on("change", (latest) => {
      if (latest) {
        setPrevBtnDisabled(false);
      } else {
        setPrevBtnDisabled(true);
      }
    });
  }, [scrollXProgress]);

  useEffect(() => {
    return scrollXProgress.on("change", (latest) => {
      if (latest > 0.99) {
        setNextBtnDisabled(true);
      } else {
        setNextBtnDisabled(false);
      }
    });
  }, [scrollXProgress]);

  const standardCardRef = useRef(null);
  const simpleCardRef = useRef(null);
  let [index, setIndex] = useState(0);
  let cards = [
    {
      id: 1,
      card: (
        <BusinessCardStandard
          ref={standardCardRef}
          key={1}
          formValues={formValues}
          color={isColor}
          colorDarkShade={colorShades[isColor]}
        />
      ),
      cardSmall: (
        <BusinessCardStandardSmall
          key={1}
          formValues={formValues}
          color={isColor}
          colorDarkShade={colorShades[isColor]}
        />
      ),
    },
    {
      id: 2,
      card: (
        <BusinessCardSimple
          key={2}
          ref={simpleCardRef}
          formValues={formValues}
          color={isColor}
        />
      ),
      cardSmall: (
        <BusinessCardSimpleSmall
          key={2}
          formValues={formValues}
          color={isColor}
        />
      ),
    },
  ];
  const htmlToImageConvert = (index) => {
    let dynamicRef = null;
    switch (index) {
      case 0:
        dynamicRef = standardCardRef;
        break;
      case 1:
        dynamicRef = simpleCardRef;
    }
    toPng(dynamicRef.current, { cacheBust: false })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = "business-card.png";
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {});
  };
  return (
    <Fragment>
      <div className="w-full border border-soft bg-secondary rounded-6 p-3 sm:p-7">
        <header className="flex justify-between items-center pb-5">
          <HeadingLg>Select Card Style</HeadingLg>
          <div className="flex">
            <IconButton
              onClick={() => setIndex(index - 1)}
              disabled={index === 0 ? true : false}
              intent="neutralSoft"
              label="Business card icon for left slide"
              className="rounded-tr-none rounded-br-none"
            >
              <ChevronLeft />
            </IconButton>
            <IconButton
              onClick={() => setIndex(index + 1)}
              disabled={index + 1 < cards.length ? false : true}
              intent="neutralSoft"
              label="Business card icon for right slide"
              className="rounded-tl-none rounded-bl-none"
            >
              <ChevronRight />
            </IconButton>
          </div>
        </header>
        <MotionConfig transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}>
          <div className="relative overflow-hidden mb-6">
            <motion.div
              animate={{ x: `-${index * 100}%` }}
              className="flex gap-x-1"
            >
              {cards.map(({ card, cardSmall, id }) => (
                <Fragment key={id}>
                  <div className="my-[2px]">
                    <div className="hidden sm:flex ml-[2px]">{card}</div>
                    <div className="flex sm:hidden ml-[2px]">{cardSmall}</div>
                  </div>
                </Fragment>
              ))}
            </motion.div>
          </div>
        </MotionConfig>
        <div className="flex justify-between items-center pb-4">
          <HeadingLg>Select Card Style</HeadingLg>
          <div>
            <IconButton
              onClick={() => scrollTo("left", scrollRef, 200)}
              as={motion.button}
              disabled={prevBtnDisabled}
              intent="neutralSoft"
              label="Business card icon for left slide"
              className="rounded-tr-none rounded-br-none"
            >
              <ChevronLeft />
            </IconButton>

            <IconButton
              onClick={() => scrollTo("right", scrollRef, 200)}
              disabled={nextBtnDisabled}
              as={motion.button}
              intent="neutralSoft"
              label="Business card icon for right slide"
              className="rounded-tl-none rounded-bl-none"
            >
              <ChevronRight />
            </IconButton>
          </div>
        </div>
        <div
          ref={scrollRef}
          className="flex gap-2 sm:gap-3 overflow-x-auto p-1"
          style={{ scrollbarWidth: "none" }}
        >
          {buttonList.map(({ color }) => (
            <IconButton
              key={color}
              onClick={(e) => {
                setIsColor(color);
              }}
              aria-checked={isColor === color}
              style={{ backgroundColor: color }}
              className={cn(
                "w-[52px] h-[39px] sm:w-[64px] sm:h-[48px] rounded-5 leading-4 flex-shrink-0"
              )}
              intent="primary"
              label="checkicon"
            >
              <span
                aria-hidden
                className={cn(
                  "material-symbols-outlined h-[18px] w-[18px] text-20 opacity-0 pointer-events-none",
                  isColor === color ? "opacity-1" : ""
                )}
              >
                done
              </span>
            </IconButton>
          ))}
        </div>
      </div>
      <div className="flex justify-between items-center pt-6 flex-wrap sm:flex-nowrap gap-3">
        <Button
          onClick={() => {
            setIsColor(buttonList[0].color);
          }}
          className="rounded-5 w-full sm:w-fit"
          intent="outline"
        >
          Restore to Default
        </Button>
        <Button
          onClick={() => {
            htmlToImageConvert(index);
          }}
          className="rounded-5 w-full sm:w-fit"
          iconStart={DownloadIcon}
        >
          Download Business Card
        </Button>
      </div>
      <div className="flex fixed sm:hidden z-0">
        {cards.map(({ card, id }) => (
          <div key={id}>{card}</div>
        ))}
      </div>
    </Fragment>
  );
};
const buttonList = [
  {
    color: "#3AB98D",
  },
  {
    color: "#E54666",
  },
  {
    color: "#0091FF",
  },
  {
    color: "#F76808",
  },
  {
    color: "#05A2C2",
  },
  { color: "#12864E" },
  { color: "#C62F94" },
  { color: "#e4d00a" },
  { color: "#756ab6" },
];
const colorShades = {
  "#3AB98D": "#129165",
  "#E54666": "#ca244d",
  "#0091FF": "#0b68cb",
  "#F76808": "#99543a",
  "#05A2C2": "#0c7792",
  "#12864E": "#0e6b3e",
  "#C62F94": "#9e2576",
  "#e4d00a": "#b6a608",
  "#756ab6": "#5d5491",
};
export { SelectBusinessCard };
