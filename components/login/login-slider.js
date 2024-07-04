import { cn } from "@/utils";
import React, { useEffect, useState } from "react";
import { BodyMd, HeadingLg } from "../ui/typography";
import Image from "next/image";

const onboardings = [
  {
    title: "Manage Business From All Device",
    description:
      "With Karobar App you can manage all your business customers and supplier wherever you are without worrying about an internet.",
  },
  {
    title: "Insightful Business Reports",
    description:
      "With Karobar App you can manage all your business customers and supplier wherever you are without worrying about an internet.",
  },
  {
    title: "Multi Businesses & Staffs",
    description:
      "With Karobar App you can manage all your business customers and supplier wherever you are without worrying about an internet.",
  },
  {
    title: "Secure & Reliable",
    description:
      "With Karobar App you can manage all your business customers and supplier wherever you are without worrying about an internet.",
  },
];

function LoginSlider() {
  const [index, setIndex] = useState(0);
  const sliderData = onboardings[index];

  useEffect(() => {
    let id = setTimeout(() => {
      setIndex(index === onboardings.length - 1 ? 0 : index + 1);
    }, 3000);
    return () => clearTimeout(id);
  }, [index]);

  return (
    <div className="space-y-6">
      <div className="flex gap-y-4 flex-col items-center">
        <figure className="w-[510px] aspect-[1/0.69] relative ">
          <Image
            unoptimized
            fill
            alt={`Login Slider ${index + 1}`}
            src={`/img/login-slider-${index + 1}.png`}
            className="w-full h-full object-contain"
          />
        </figure>

        <div className="text-center max-w-[420px] w-full space-y-2">
          <HeadingLg as="h2" className="text-24">
            {sliderData.title}
          </HeadingLg>
          <BodyMd as="p" className="text-default-secondary">
            {sliderData.description}
          </BodyMd>
        </div>
      </div>

      <ol className="flex justify-center gap-x-2.5">
        {onboardings.map(($, idx) => {
          const active = idx == index;
          return (
            <li key={idx}>
              <button
                onClick={() => setIndex(idx)}
                aria-label={`Move to onboarding slider at position ${idx}`}
                className={cn(
                  "w-2 h-2 transition-all duration-200 rounded-full bg-surface",
                  active && "w-4 bg-fill-primary"
                )}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export { LoginSlider };
