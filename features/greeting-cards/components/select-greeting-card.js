import React, { useImperativeHandle, useRef, useState } from "react";
import { GreetingCard } from "./greeting-card";
import { MotionConfig, frame, motion } from "framer-motion";
import { BodyMd, BodyXs, HeadingLg } from "@/components/ui/typography";
import { IconButton } from "@/components/ui/icon-button";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { cn } from "@/utils";
import { Switch } from "@/components/ui/switch";
import { toPng } from "html-to-image";
import VisuallyHidden from "@/components/ui/visually-hidden";
import { Skeleton } from "@/components/ui/skeleton";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { region } from "@/config/region";

const SelectGreetingCard = React.forwardRef(
  ({ formValues, cardData, isLoading, setIsDownloading }, ref) => {
    const contentEl = useRef([]);
    const { t } = useTranslation();
    const [selectedFrame, setSelectedFrame] = useState(2);
    const [toggleKarobarLogoHide, setToggleKarobarLogoHide] = useState(false);

    useImperativeHandle(ref, () => ({
      downloadCard: () => {
        const isFile = formValues?.businessImage instanceof File;
        setIsDownloading(true);
        toPng(contentEl.current[index], { cacheBust: !isFile })
          .then((dataUrl) => {
            console.log({ dataUrl });
            const link = document.createElement("a");
            link.download = `${cardData?.category_title?.split(" ").join("_")}`;
            link.href = dataUrl;
            link.click();
          })
          .catch((err) => {
            console.error("Error generating image:", err);
          })
          .finally(() => {
            setIsDownloading(false);
          });
      },
    }));

    const frameOptions = [
      {
        id: 1,
        frame: (
          <div className="w-[63px] sm:w-[73px] aspect-[73/80] border border-soft rounded-4 bg-background flex flex-col items-center justify-center cursor-pointer">
            <span
              className="material-symbols-outlined text-icon-icon"
              style={{ fontSize: "18px" }}
            >
              block
            </span>
            <BodyXs className="text-default font-medium">{t("none")}</BodyXs>
          </div>
        ),
      },
      {
        id: 2,
        frame: (
          <div className="w-[63px] sm:w-[73px] aspect-[73/80] relative border border-soft rounded-4 bg-background overflow-hidden cursor-pointer">
            <span
              className="absolute left-0 material-symbols-outlined ml-1 mt-1 text-icon-icon"
              style={{ fontSize: "14px" }}
            >
              store
            </span>
            <div className="absolute bottom-0 w-full text-center">
              <p
                style={{ color: cardData?.color }}
                className="text-[4px] pb-0.5 font-medium"
              >
                {t("businessName")}
              </p>
              <div
                className="flex justify-between items-center px-1 text-white py-[1px]"
                style={{ backgroundColor: cardData?.color }}
              >
                <div className="flex justify-center items-center gap-[1px]">
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: "3px" }}
                  >
                    call
                  </span>
                  <p className="text-white text-[3px]">{t("phoneNumber")}</p>
                </div>
                <div className="flex justify-center items-center gap-[1px]">
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: "3px" }}
                  >
                    location_on
                  </span>
                  <p className="text-white text-[3px]">{t("address")}</p>
                </div>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 3,
        frame: (
          <div className="w-[63px] sm:w-[73px] aspect-[73/80] relative border border-soft rounded-4 bg-background overflow-hidden cursor-pointer">
            <span
              className="absolute left-0 material-symbols-outlined ml-1 mt-1 text-icon-icon"
              style={{ fontSize: "14px" }}
            >
              store
            </span>
            <div className="absolute bottom-0 w-full text-left">
              <div
                className="px-1 text-white py-0.5"
                style={{ backgroundColor: cardData?.color }}
              >
                <p className="text-white text-[4px] font-medium">
                  {t("businessName")}
                </p>
                <div className="flex items-center gap-x-[1px]">
                  <p className="text-white text-[3px] opacity-90">
                    {t("address")}
                  </p>
                  <span className="text-[3px] -mt-0.5">.</span>
                  <p className="text-white text-[3px] opacity-90">
                    {t("phoneNumber")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 4,
        frame: (
          <div className="w-[63px] sm:w-[73px] aspect-[73/80] relative border border-soft rounded-4 bg-background overflow-hidden cursor-pointer">
            <span
              className="absolute left-0 material-symbols-outlined ml-1 mt-1 text-icon-icon"
              style={{ fontSize: "14px" }}
            >
              store
            </span>
            <div className="absolute bottom-0 w-full text-center">
              <p
                className="text-[4px] font-medium"
                color={{ color: cardData?.color }}
              >
                {t("businessName")}
              </p>
              <div className="flex justify-between items-center px-1 py-0.5">
                <div className="flex justify-center items-center gap-[1px]">
                  <span
                    className="material-symbols-outlined filled-icon"
                    style={{ fontSize: "3px", color: cardData?.color }}
                  >
                    call
                  </span>
                  <p className="text-[3px]">{t("phoneNumber")}</p>
                </div>
                <div className="flex justify-center items-center gap-[1px]">
                  <span
                    className="material-symbols-outlined filled-icon"
                    style={{ fontSize: "3px", color: cardData?.color }}
                  >
                    location_on
                  </span>
                  <p className="text-[3px]">{t("address")}</p>
                </div>
              </div>
            </div>
          </div>
        ),
      },
    ];

    // we are calculating index based value for selected frame in order to make it easier
    // to calculate x coordinates of slider
    const index = selectedFrame - 1;

    return (
      <div className="w-full sm:w-[555px] border border-soft bg-secondary rounded-6 p-3 sm:p-7">
        <header className="flex justify-between items-center pb-5">
          <HeadingLg>{t("selectCard")}</HeadingLg>
          <div className="flex">
            <IconButton
              onClick={() => {
                const nextFrame = selectedFrame - 1;
                setSelectedFrame(nextFrame);
                mixpanel.trackEditGreetingCardAction({ frame: nextFrame });
              }}
              disabled={selectedFrame === 1}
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
              disabled={selectedFrame === frameOptions.length}
              onClick={() => {
                const nextFrame = selectedFrame + 1;
                setSelectedFrame(nextFrame);
                mixpanel.trackEditGreetingCardAction({ frame: nextFrame });
              }}
            >
              <ChevronRight />
            </IconButton>
          </div>
        </header>
        {!isLoading ? (
          <MotionConfig
            transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
          >
            <div className="relative w-full sm:w-[500px] overflow-hidden mb-6 mx-auto shadow-2 rounded-4">
              <motion.div
                initial={false}
                className="flex"
                animate={{ x: `-${index * 100}%` }}
              >
                {frameOptions.map(({ id }, index) => (
                  <GreetingCard
                    key={id}
                    ref={(node) => (contentEl.current[index] = node)}
                    frameNumber={id}
                    hideKarobarLogo={toggleKarobarLogoHide}
                    formValues={formValues}
                    image={cardData?.image}
                    color={cardData?.color}
                  />
                ))}
              </motion.div>
            </div>
          </MotionConfig>
        ) : (
          <Skeleton className="relative w-full sm:w-[500px] shrink-0 aspect-[23/25] mb-6 overflow-hidden rounded-4" />
        )}

        <div className="flex justify-between items-center pb-4">
          <HeadingLg>{t("selectFrame")}</HeadingLg>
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
              key={id}
              className={cn(
                "rounded-4 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-focus focus-visible:ring-offset-soft",
                selectedFrame == id
                  ? "rounded-4 outline-none ring-2 ring-offset-2 ring-focus ring-offset-soft"
                  : "",
              )}
              onClick={() => {
                setSelectedFrame(id);
                mixpanel.trackEditGreetingCardAction({ frame: id });
              }}
            >
              {frame}
              <VisuallyHidden>Select Frame</VisuallyHidden>
            </button>
          ))}
        </div>
        <div className="w-full bg-background flex items-center justify-between p-4 rounded-4">
          <BodyMd className="font-medium">
            {t("hideBrandingFill", { appName: region.appName })}
          </BodyMd>
          <Switch
            aria-label="Hide or display karobar logo"
            checked={toggleKarobarLogoHide}
            onCheckedChange={(checked) => {
              setToggleKarobarLogoHide(checked);
              mixpanel.trackEditGreetingCardAction({
                hideAppBranding: checked,
              });
            }}
          />
        </div>
      </div>
    );
  },
);

SelectGreetingCard.displayName = "SelectGreetingCard";
export { SelectGreetingCard };
