import React, { useEffect, useState } from "react";
import { BodyMd, BodySm, HeadingSm } from "@/components/ui/typography";
import Image from "next/image";
import { Card, CardBody } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import RegionImage from "@/components/region-image";
import { useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { cn } from "@/utils";

function TestimonialSlider({ testimonials }) {
  const { t } = useTranslation();
  const country = useUserCountry();
  const isNepal = country.code === "np";
  return (
    <div className="flex flex-col gap-12 items-center justify-between h-full">
      <div
        className={cn(
          "w-full h-full grid items-end",
          testimonials?.length === 0 && "items-center",
        )}
      >
        <figure className="w-full aspect-[1/0.6] relative ">
          <RegionImage
            unoptimized
            fill
            alt={t("onboardingTitle1")}
            absolute={!isNepal}
            src={isNepal ? "login-slider-1.png" : "/img/login-slider-1.png"}
            className="w-full h-full object-contain"
          />
        </figure>
      </div>
      {testimonials?.length > 0 && (
        <TestimonialCardSlider testimonials={testimonials} />
      )}
    </div>
  );
}

function StarIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="17"
      fill="none"
      viewBox="0 0 18 17"
    >
      <path
        fill="#F7A23B"
        d="M9 0l3.153 4.66 5.406 1.559-3.458 4.439.19 5.623L9 14.364l-5.29 1.917.189-5.623L.44 6.218 5.847 4.66 9 0z"
      ></path>
    </svg>
  );
}
function TestimonialCardSlider({ testimonials }) {
  const [index, setIndex] = useState(0);
  const sliderData = testimonials?.[index];

  const stars = Array(sliderData?.stars).fill(<StarIcon />);

  useEffect(() => {
    let id = setTimeout(() => {
      setIndex(index === testimonials?.length - 1 ? 0 : index + 1);
    }, 3000);
    return () => clearTimeout(id);
  }, [index, testimonials?.length]);

  return (
    <Card>
      <CardBody className="gap-5 relative">
        <div className="flex gap-2">
          {stars.map((star, index) => (
            <span key={index}>{star}</span>
          ))}
        </div>
        <BodyMd className="text-default-secondary h-[75px] overflow-hidden">
          {sliderData?.text}
        </BodyMd>
        <div className="flex gap-3 items-center">
          <figure className="relative h-[50px] aspect-square">
            <Image
              alt={sliderData?.name}
              src={sliderData?.photo}
              fill
              className="rounded-full object-cover"
            />
          </figure>
          <div>
            <HeadingSm>{sliderData?.name}</HeadingSm>
            <BodySm>{sliderData?.business}</BodySm>
          </div>
        </div>
        <div className="flex gap-3 absolute right-0 bottom-0">
          <IconButton
            intent="neutralOutline"
            className="rounded-full focus:bg-fill-primary focus:text-primary-on-bg-fill focus:ring-0 focus:ring-offset-0 focus:border-none"
            onClick={() => {
              setIndex((prevIndex) => {
                if (prevIndex === 0) {
                  return testimonials?.length - 1;
                } else {
                  return prevIndex - 1;
                }
              });
            }}
          >
            <ChevronLeft />
          </IconButton>
          <IconButton
            intent="neutralOutline"
            className="rounded-full focus:bg-fill-primary focus:text-primary-on-bg-fill focus:ring-0 focus:ring-offset-0 focus:border-none"
            onClick={() => {
              setIndex((prevIndex) => {
                if (prevIndex === testimonials?.length - 1) {
                  return 0;
                } else {
                  return prevIndex + 1;
                }
              });
            }}
          >
            <ChevronRight />
          </IconButton>
        </div>
      </CardBody>
    </Card>
  );
}

export { TestimonialSlider };
