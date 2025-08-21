import { CheckCircle, ChevronLeft, ChevronRight } from "@/components/icons";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, HeadingSm } from "@/components/ui/typography";
import { useUpdateInvoiceSettings } from "@/query-mutations/invoice-settings";
import { useBusinessStore } from "@/stores/business";
import { cn, scrollTo } from "@/utils";
import { motion, useScroll } from "framer-motion";
import { debounce } from "lodash";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { InvoiceStyleCompact, InvoiceStyleStandard } from "./invoice-style";
import mixpanel from "@/lib/mixpanel";

export const ManageStylesAndColorsSection = () => {
  const { updateInvoiceSettings, invoiceSettings } = useBusinessStore(
    useShallow((state) => ({
      invoiceSettings: state.settings.invoiceSettings,
      updateInvoiceSettings: state.updateInvoiceSettings,
    })),
  );

  const [selectedStyle, setSelectedStyle] = useState(
    invoiceSettings?.defaultInvoiceStyle?.style || styleOptions[0]?.value,
  );

  const scrollRef = useRef();
  const [currentColor, setCurrentColor] = useState(
    invoiceSettings?.defaultInvoiceStyle?.color || colorOptions[0].color,
  );

  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(false);
  const { scrollXProgress } = useScroll({ container: scrollRef });

  useEffect(() => {
    if (
      currentColor === colorOptions[7].color ||
      currentColor === colorOptions[8].color
    ) {
      scrollTo("right", scrollRef, 200);
    }
  }, [currentColor, selectedStyle]);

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

  const { mutate } = useUpdateInvoiceSettings();

  return (
    <div className="flex flex-col md:flex-row gap-4 items-start justify-start">
      <div className="bg-background p-6 rounded-[16px] border border-soft space-y-8 w-full md:w-[480px] flex-shrink-0">
        <div className="space-y-4">
          <HeadingSm className="py-1.5">Select Styles</HeadingSm>
          <ButtonRadioGroup
            value={selectedStyle}
            onValueChange={debounce((value) => {
              mixpanel.trackInvoiceSettings({ invoiceType: value });
              setSelectedStyle(value);
              updateInvoiceSettings({
                defaultInvoiceStyle: {
                  style: value,
                  color: currentColor,
                },
              });
              mutate({
                meta: {
                  default_invoice_style: {
                    style: value,
                    color: currentColor,
                  },
                },
              });
            }, 300)}
            loop={false}
            className="flex gap-4 justify-start items-center"
          >
            {styleOptions.map(({ label, value, src }) => (
              <ButtonRadioItem
                intent="plain"
                key={value}
                value={value}
                className="w-[100px] hover:bg-transparent flex flex-col items-start gap-2 rounded-4 focus-visible:ring-offset-[6px] p-0 cursor-pointer"
              >
                <figure
                  className={cn(
                    "w-[100px] h-[120px] aspect-square relative overflow-hidden rounded-4",
                    value === selectedStyle &&
                      "ring-2 ring-offset-2 ring-offset-soft ring-focus",
                  )}
                >
                  <Image src={src} alt={`preview of ${value} style`} fill />
                  <span
                    aria-hidden
                    className={cn(
                      "absolute bottom-2 left-2 opacity-0",
                      value === selectedStyle && "opacity-100",
                    )}
                  >
                    <CheckCircle />
                  </span>
                </figure>
                <BodyMd className="font-medium">{label}</BodyMd>
              </ButtonRadioItem>
            ))}
          </ButtonRadioGroup>
        </div>
        {selectedStyle === "standard" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <HeadingSm>Select Color</HeadingSm>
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
              className="flex gap-2 overflow-x-auto p-1"
              style={{ scrollbarWidth: "none" }}
            >
              {colorOptions.map(({ color }) => (
                <IconButton
                  key={color}
                  onClick={debounce(() => {
                    mixpanel.trackInvoiceSettings({ color });
                    setCurrentColor(color);
                    updateInvoiceSettings({
                      defaultInvoiceStyle: {
                        style: selectedStyle,
                        color,
                      },
                    });
                    mutate({
                      meta: {
                        default_invoice_style: {
                          style: selectedStyle,
                          color,
                        },
                      },
                    });
                  }, 300)}
                  aria-checked={currentColor === color}
                  style={{ backgroundColor: color }}
                  className={cn(
                    "w-[48px] h-[36px] rounded-4 leading-4 flex-shrink-0",
                  )}
                  intent="primary"
                  label="checkicon"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "opacity-0 text-white pointer-events-none",
                      currentColor === color && "opacity-1",
                    )}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      fill="none"
                      viewBox="0 0 16 16"
                    >
                      <mask
                        id="mask0_2094_28725"
                        style={{ maskType: "alpha" }}
                        width="16"
                        height="16"
                        x="0"
                        y="0"
                        maskUnits="userSpaceOnUse"
                      >
                        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                      </mask>
                      <g mask="url(#mask0_2094_28725)">
                        <path
                          fill="currentColor"
                          d="M6.367 10.1l5.65-5.65a.65.65 0 01.475-.2c.183 0 .341.067.475.2.133.133.2.292.2.475a.649.649 0 01-.2.475l-6.134 6.133a.64.64 0 01-.466.2.64.64 0 01-.467-.2L3.033 8.667a.62.62 0 01-.191-.475.68.68 0 01.208-.475.649.649 0 01.475-.2c.183 0 .342.066.475.2L6.367 10.1z"
                        ></path>
                      </g>
                    </svg>
                  </span>
                </IconButton>
              ))}
            </div>
          </div>
        )}
      </div>
      {/* <div className="p-8 rounded-4 border border-soft bg-white w-full pointer-events-none select-none">
        {selectedStyle === "standard" && (
          <InvoiceStyleStandard currentColor={currentColor} />
        )}
        {selectedStyle === "compact" && <InvoiceStyleCompact />}
      </div>*/}
    </div>
  );
};
const colorOptions = [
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

const styleOptions = [
  { label: "Standard", value: "standard", src: "/img/invoice-style-1.png" },
  { label: "Compact", value: "compact", src: "/img/invoice-style-2.png" },
];
