import { ChevronLeft, ChevronRight, DownloadIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { HeadingLg } from "@/components/ui/typography";
import { BusinessCardStandard } from "./business-card-standard";
import { cn, scrollTo } from "@/utils";
import { motion, MotionConfig, useScroll } from "framer-motion";
import React, { Fragment, useEffect, useRef, useState } from "react";
import { BusinessCardSimple } from "./business-card-simple";
import { toPng } from "html-to-image";
import { Button } from "@/components/ui/button";
import mixpanel from "@/lib/mixpanel";
import { BusinessCardClassic } from "./business-card-classic";
import { BusinessCardDynamic } from "./business-card-dynamic";
import { useTranslation } from "@/lib/next-i18next";

const SelectBusinessCard = ({ formValues, restoreToDefaultForm }) => {
  const scrollRef = useRef(null);
  const standardCardRef = useRef(null);
  const simpleCardRef = useRef(null);
  const classicCardRef = useRef(null);
  const dynamicCardRef = useRef(null);

  const [index, setIndex] = useState(0);
  const { t } = useTranslation();
  const [isColor, setIsColor] = useState(selectColorButtons[0].color);
  const [isDownloading, setIsDownloading] = useState(false);

  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(false);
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

  let cards = [
    {
      id: 1,
      card: (
        <BusinessCardStandard
          ref={standardCardRef}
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
          ref={simpleCardRef}
          formValues={formValues}
          color={isColor}
        />
      ),
    },
    {
      id: 3,
      card: (
        <BusinessCardClassic
          ref={classicCardRef}
          formValues={formValues}
          color={isColor}
        />
      ),
    },
    {
      id: 4,
      card: (
        <BusinessCardDynamic
          ref={dynamicCardRef}
          formValues={formValues}
          color={isColor}
          colorDarkShade={colorShades[isColor]}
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
        break;
      case 2:
        dynamicRef = classicCardRef;
        break;
      case 3:
        dynamicRef = dynamicCardRef;
    }
    let fileName = formValues.yourName + " Business Card";
    fileName = fileName.split(" ").join("_");
    const isFile = formValues?.businessImage instanceof File;
    setIsDownloading(true);
    toPng(dynamicRef.current, { cacheBust: !isFile })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = `${fileName}.png`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error("Error generating image:", err);
      })
      .finally(() => {
        setIsDownloading(false);
      });
  };

  function restoreToDefault() {
    setIsColor(selectColorButtons[0].color);
    setIndex(0);
    restoreToDefaultForm();
  }

  return (
    <Fragment>
      <div className="w-full border border-soft bg-secondary rounded-6 p-3 sm:p-7">
        <header className="flex justify-between items-center pb-5">
          <HeadingLg>{t("selectCardStyle")}</HeadingLg>
          <div className="flex">
            <IconButton
              intent="neutralSoft"
              disabled={index === 0}
              onClick={() => {
                const prevFrameIndex = index - 1;
                setIndex(prevFrameIndex);
                mixpanel.trackEditBusinessCardAction({ frame: prevFrameIndex });
              }}
              label="Business card icon for left slide"
              className="rounded-tr-none rounded-br-none border-r-[1px] border-soft"
            >
              <ChevronLeft />
            </IconButton>
            <IconButton
              intent="neutralSoft"
              onClick={() => {
                const nextFrameIndex = index + 1;
                setIndex(nextFrameIndex);
                mixpanel.trackEditBusinessCardAction({ frame: nextFrameIndex });
              }}
              disabled={!(index + 1 < cards.length)}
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
              {cards.map(({ card, id }) => (
                <Fragment key={id}>
                  <div className="my-0.5">
                    <div className="flex ml-0.5">{card}</div>
                  </div>
                </Fragment>
              ))}
            </motion.div>
          </div>
        </MotionConfig>
        <div className="flex justify-between items-center pb-4">
          <HeadingLg>{t("selectColor")}</HeadingLg>
          <div>
            <IconButton
              onClick={() => scrollTo("left", scrollRef, 200)}
              as={motion.button}
              disabled={prevBtnDisabled}
              intent="neutralSoft"
              label="Business card icon for left slide"
              className="rounded-tr-none rounded-br-none border-r-[1px] border-soft"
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
          {selectColorButtons.map(({ color }, index) => (
            <IconButton
              key={color}
              intent="primary"
              onClick={() => {
                mixpanel.trackEditBusinessCardAction({ cardStyle: index });
                setIsColor(color);
              }}
              style={{ backgroundColor: color }}
              className={
                "w-[52px] h-[39px] sm:w-[64px] sm:h-[48px] rounded-5 leading-4 flex-shrink-0"
              }
            >
              <span
                aria-hidden
                className={cn(
                  "material-symbols-outlined h-[18px] w-[18px] text-20 opacity-0 pointer-events-none",
                  isColor === color ? "opacity-1" : "",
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
          onClick={restoreToDefault}
          className="rounded-5 w-full sm:w-fit"
          intent="outline"
        >
          {t("restoreToDefault")}
        </Button>
        <Button
          iconStart={DownloadIcon}
          disabled={isDownloading}
          className="rounded-5 w-full sm:w-fit"
          onClick={() => {
            htmlToImageConvert(index);
            mixpanel.trackViewBusinessCardAction({ download: true });
          }}
        >
          {t("downloadBusinessCard")}
        </Button>
      </div>
    </Fragment>
  );
};

const selectColorButtons = [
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
