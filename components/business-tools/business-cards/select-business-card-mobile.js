"use client";
import { ChevronLeft, ChevronRight, DownloadIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { HeadingLg } from "@/components/ui/typography";
import {
  BusinessCardStandard,
  BusinessCardStandardSmall,
} from "./business-card-standard";
import { cn } from "@/lib/utils";
import { useScroll, useTransform } from "framer-motion";
import React, { Fragment, useContext, useRef, useState } from "react";
import { BusinessContext } from "@/app/(dashboard)/business-tools/business-cards/page";
import {
  BusinessCardSimple,
  BusinessCardSimpleSmall,
} from "./business-card-simple";
import { toPng } from "html-to-image";
import { Button } from "@/components/ui/button";
import { debounce } from "lodash";

const SelectBusinessCardMobile = () => {
  const [color, setColor] = useState("#3AB98D");
  const [colorActive, setColorActive] = useState("#129165");
  const [activeBtn, setActiveBtn] = useState("#3AB98D");
  const [scrollValue, setScrollValue] = useState(0);
  const [scrollCardValue, setScrollCardValue] = useState(0);
  // scroll for color buttons
  const scrollRef = useRef(null);
  const scrollXProgress = useScroll({ container: scrollRef });
  useTransform(
    scrollXProgress.scrollXProgress,
    debounce((value) => {
      setScrollValue(value);
    }, 100)
  );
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
  // scroll for business cards
  const scrollCardRef = useRef(null);
  const cardScrollXProgress = useScroll({ container: scrollCardRef });
  useTransform(
    cardScrollXProgress.scrollXProgress,
    debounce((value) => {
      setScrollCardValue(value);
      if (value < 0.55) {
        scrollToCard("left");
      } else {
        scrollToCard("right");
      }
    }, 100)
  );
  function scrollToCard(position) {
    const element = scrollCardRef.current;
    const scrollLeft = element.scrollLeft;
    const scrollAmount = 400;
    const direction = position == "left" ? -1 : 1;
    element.scrollTo({
      top: 0,
      left: scrollLeft + direction * scrollAmount,
      behavior: "smooth",
    });
  }

  const buttonList = [
    {
      colorActive: "#129165",
      color: "#3AB98D",
    },
    {
      colorActive: "#ca244d",
      color: "#E54666",
    },
    {
      colorActive: "#0b68cb",
      color: "#0091FF",
    },
    {
      colorActive: "#99543a",
      color: "#F76808",
    },
    {
      colorActive: "#0c7792",
      color: "#05A2C2",
    },
    { colorActive: "#0e6b3e", color: "#12864E" },
    { colorActive: "#9e2576", color: "#C62F94" },
    { colorActive: "#b6a608", color: "#e4d00a" },
    { colorActive: "#5d5491", color: "#756ab6" },
  ];
  function colorChange(color, colorActive) {
    setColor(color);
    setColorActive(colorActive);
    setActiveBtn(color);
  }
  const { formValues } = useContext(BusinessContext);

  const standardCardRef = useRef(null);
  const simpleCardRef = useRef(null);

  let cards = [
    {
      id: 1,
      card: (
        <BusinessCardStandardSmall
          key={1}
          formValues={formValues}
          color={color}
          colorActive={colorActive}
        />
      ),
      cardForDownload: (
        <BusinessCardStandard
          ref={standardCardRef}
          key={1}
          formValues={formValues}
          color={color}
          colorActive={colorActive}
        />
      ),
    },
    {
      id: 2,
      card: (
        <BusinessCardSimpleSmall
          key={2}
          formValues={formValues}
          color={color}
          colorActive={colorActive}
        />
      ),
      cardForDownload: (
        <BusinessCardSimple
          key={2}
          ref={simpleCardRef}
          formValues={formValues}
          color={color}
          colorActive={colorActive}
        />
      ),
    },
  ];
  const htmlToImageConvert = (value) => {
    let dynamicRef = null;
    if (value < 0.55) {
      dynamicRef = standardCardRef;
    } else if (value >= 0.55) {
      dynamicRef = simpleCardRef;
    }
    toPng(dynamicRef.current, { cacheBust: false })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = "business-card.png";
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
      });
  };
  function restoreDefault() {
    setColor("#3AB98D");
    setColorActive("#129165");
    setActiveBtn("#3AB98D");
  }
  return (
    <Fragment>
      <div className="w-full border border-soft bg-secondary rounded-6 p-8">
        <header className="flex justify-between items-center pb-6">
          <HeadingLg>Select Card Style</HeadingLg>
          <div>
            {scrollCardValue == 0 ? (
              <IconButton
                disabled
                intent="neutralSoft"
                label="Business card icon for left slide"
                className="rounded-tr-none rounded-br-none"
              >
                <ChevronLeft />
              </IconButton>
            ) : (
              <IconButton
                onClick={() => scrollToCard("left")}
                intent="neutralSoft"
                label="Business card icon for left slide"
                className="rounded-tr-none rounded-br-none"
              >
                <ChevronLeft />
              </IconButton>
            )}

            {scrollCardValue < 0.99 ? (
              <IconButton
                onClick={() => scrollToCard("right")}
                intent="neutralSoft"
                label="Business card icon for right slide"
                className="rounded-tl-none rounded-bl-none"
              >
                <ChevronRight />
              </IconButton>
            ) : (
              <IconButton
                disabled
                intent="neutralSoft"
                label="Business card icon for right slide"
                className="rounded-tl-none rounded-bl-none"
              >
                <ChevronRight />
              </IconButton>
            )}
          </div>
        </header>
        <div
          ref={scrollCardRef}
          className="flex overflow-x-auto gap-4 mb-7"
          style={{ scrollbarWidth: "none" }}
        >
          {cards.map(({ card, id }) => (
            <div key={id} className="mx-1 my-1">
              {card}
            </div>
          ))}
        </div>
        {/* these cards are not visible and only for downloading purpose in small screens */}
        <div className="flex fixed z-0">
          {cards.map(({ cardForDownload, id }) => (
            <div key={id}>{cardForDownload}</div>
          ))}
        </div>
        <div className="flex justify-between items-center pb-4">
          <HeadingLg>Select Card Style</HeadingLg>
          <div>
            {scrollValue == 0 ? (
              <IconButton
                disabled
                intent="neutralSoft"
                label="Business card icon for left slide"
                className="rounded-tr-none rounded-br-none"
              >
                <ChevronLeft />
              </IconButton>
            ) : (
              <IconButton
                onClick={() => scrollTo("left")}
                intent="neutralSoft"
                label="Business card icon for left slide"
                className="rounded-tr-none rounded-br-none"
              >
                <ChevronLeft />
              </IconButton>
            )}

            {scrollValue < 0.99 ? (
              <IconButton
                onClick={() => scrollTo("right")}
                intent="neutralSoft"
                label="Business card icon for right slide"
                className="rounded-tl-none rounded-bl-none"
              >
                <ChevronRight />
              </IconButton>
            ) : (
              <IconButton
                disabled
                intent="neutralSoft"
                label="Business card icon for right slide"
                className="rounded-tl-none rounded-bl-none"
              >
                <ChevronRight />
              </IconButton>
            )}
          </div>
        </div>
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto p-1"
          style={{ scrollbarWidth: "none" }}
        >
          {buttonList.map(({ color, colorActive }) => (
            <IconButton
              key={color}
              onClick={(e) => {
                colorChange(color, colorActive);
              }}
              style={{ backgroundColor: color }}
              className={cn(
                "w-[64px] h-[48px] rounded-5 leading-4 flex-shrink-0"
              )}
              intent="primary"
              label="checkicon"
            >
              <span
                aria-hidden
                className={cn(
                  "material-symbols-outlined h-[18px] w-[18px] text-20 opacity-0 pointer-events-none",
                  activeBtn === color ? "opacity-1" : ""
                )}
              >
                done
              </span>
            </IconButton>
          ))}
        </div>
      </div>
      <div className="flex justify-between items-center pt-6 gap-4 flex-wrap">
        <Button
          onClick={() => {
            restoreDefault();
          }}
          className="rounded-5 w-full sm:w-auto"
          intent="outline"
        >
          Restore to Default
        </Button>
        <Button
          onClick={() => {
            htmlToImageConvert(scrollCardValue);
          }}
          className="rounded-5 w-full sm:w-auto"
          iconStart={DownloadIcon}
        >
          Download Business Card
        </Button>
      </div>
    </Fragment>
  );
};
export { SelectBusinessCardMobile };
