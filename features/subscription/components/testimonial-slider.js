import { cn } from "@/utils";
import React, { useEffect, useState } from "react";
import {
  BodyMd,
  BodySm,
  HeadingLg,
  HeadingSm,
} from "@/components/ui/typography";
import Image from "next/image";
import { Card, CardBody } from "@/components/ui/card";
import Avatar from "@/components/avatar";
import { IconButton } from "@/components/ui/icon-button";
import { ChevronLeft, ChevronRight } from "@/components/icons";

const testimonials = [
  {
    name: "Ram Karki",
    business: "Hamro Pasal",
    description:
      "The creative agency has helped me to develop a consistent brand identity that has helped my business to stand out in a crowded market. They have also designed and developed a website for my business that is both user-friendly and visually appealing.",
  },
  {
    name: "Hari Prasad",
    business: "Sajilo Bazzar",
    description:
      " They have also designed and developed a website for my business that is both user-friendly and visually appealing.",
  },
];

function TestimonialSlider() {
  const [index, setIndex] = useState(0);
  const sliderData = testimonials[index];

  useEffect(() => {
    let id = setTimeout(() => {
      setIndex(index === testimonials.length - 1 ? 0 : index + 1);
    }, 3000);
    return () => clearTimeout(id);
  }, [index]);

  return (
    <div className="flex flex-col gap-12 items-center justify-between h-full">
      <div className="w-full h-full grid items-end">
        <figure className="w-full aspect-[1/0.6] relative ">
          <Image
            unoptimized
            fill
            alt={`Login Slider ${index + 1}`}
            src={`/img/login-slider-${index + 1}.png`}
            className="w-full h-full object-contain"
          />
        </figure>
      </div>

      <Card>
        <CardBody className="gap-5 relative">
          <div className="flex gap-2">
            <StarIcon />
            <StarIcon />
            <StarIcon />
            <StarIcon />
            <StarIcon />
          </div>
          <BodyMd className="text-default-secondary">
            {sliderData.description}
          </BodyMd>
          <div className="flex gap-3 items-center">
            <Avatar
              className="rounded-full h-[50px]"
              src="https://www.mnp.ca/-/media/foundation/integrations/personnel/2020/12/16/13/57/personnel-image-4483.jpg?h=800&w=600&hash=9D5E5FCBEE00EB562DCD8AC8FDA8433D"
            />
            <div>
              <HeadingSm>{sliderData.name}</HeadingSm>
              <BodySm>{sliderData.business}</BodySm>
            </div>
          </div>
          <div className="flex gap-3 absolute right-0 bottom-0">
            <IconButton
              intent="neutralOutline"
              className="rounded-full focus:bg-fill-primary focus:text-primary-on-bg-fill focus:ring-0 focus:ring-offset-0 focus:border-none"
              onClick={() => {
                setIndex((prevIndex) => {
                  if (prevIndex === 0) {
                    return testimonials.length - 1;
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
                  if (prevIndex === testimonials.length - 1) {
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

export { TestimonialSlider };
