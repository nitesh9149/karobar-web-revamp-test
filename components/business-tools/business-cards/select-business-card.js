"use client";
import { ChevronLeft, ChevronRight, DownloadIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { HeadingLg } from "@/components/ui/typography";
import {
  BusinessCardStandard,
} from "./business-card-standard";
import { cn } from "@/lib/utils";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useTransform,
} from "framer-motion";
import React, { Fragment, useContext, useRef, useState } from "react";
import { BusinessContext } from "@/app/(dashboard)/business-tools/business-cards/page";
import { BusinessCardSimple } from "./business-card-simple";
import { toPng } from "html-to-image";
import { Button } from "@/components/ui/button";
import { debounce } from "lodash";

const SelectBusinessCard = () => {
  const [color, setColor] = useState("#3AB98D");
  const [colorActive, setColorActive] = useState("#129165");
  const [activeBtn, setActiveBtn] = useState("#3AB98D");
  const [scrollValue, setScrollValue] = useState(0);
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

  const standardCardRef = useRef(null);
  const simpleCardRef = useRef(null);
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
  let [index, setIndex] = useState(0);
  function colorChange(color, colorActive) {
    setColor(color);
    setColorActive(colorActive);
    setActiveBtn(color);
  }
  const { formValues } = useContext(BusinessContext);
  let cards = [
    {
      id: 1,
      card: (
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
          <div className="flex">
            <AnimatePresence initial={false}>
              {index > 0 ? (
                <motion.div onClick={() => setIndex(index - 1)}>
                  <IconButton
                    intent="neutralSoft"
                    label="Business card icon for left slide"
                    className="rounded-tr-none rounded-br-none"
                  >
                    <ChevronLeft />
                  </IconButton>
                </motion.div>
              ) : (
                <IconButton
                  disabled
                  intent="neutralSoft"
                  label="Business card icon for left slide"
                  className="rounded-tr-none rounded-br-none"
                >
                  <ChevronLeft />
                </IconButton>
              )}
            </AnimatePresence>
            <AnimatePresence initial={false}>
              {index + 1 < cards.length ? (
                <motion.div onClick={() => setIndex(index + 1)}>
                  <IconButton
                    intent="neutralSoft"
                    label="Business card icon for right slide"
                    className="rounded-tl-none rounded-bl-none"
                  >
                    <ChevronRight />
                  </IconButton>
                </motion.div>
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
            </AnimatePresence>
          </div>
        </header>
        <MotionConfig transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}>
          <div className="relative overflow-hidden mb-8">
            <motion.div animate={{ x: `-${index * 100}%` }} className="flex">
              {cards.map(({ card, id }) => (
                <div key={id} className="mx-5 my-2">
                  {card}
                </div>
              ))}
            </motion.div>
          </div>
        </MotionConfig>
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
      <div className="flex justify-between items-center pt-6">
        <Button
          onClick={() => {
            restoreDefault();
          }}
          className="rounded-5"
          intent="outline"
        >
          Restore to Default
        </Button>
        <Button
          onClick={() => {
            htmlToImageConvert(index);
          }}
          className="rounded-5"
          iconStart={DownloadIcon}
        >
          Download Business Card
        </Button>
      </div>
    </Fragment>
  );
};
export { SelectBusinessCard };
