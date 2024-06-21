import React, { useState } from "react";
import Lottie from "lottie-react";
import onboarding1 from "../../public/lottie-files/onboarding-1.json";
import onboarding2 from "../../public/lottie-files/onboarding-2.json";
import onboarding3 from "../../public/lottie-files/onboarding-3.json";
import onboarding4 from "../../public/lottie-files/onboarding-4.json";

import { cn } from "@/utils";
import { BodyMd, HeadingLg } from "../ui/typography";

const onboardings = [
  {
    title: "Manage Business From All Device",
    animationData: onboarding1,
    description:
      "With Karobar App you can manage all your business customers and supplier wherever you are without worrying about an internet.",
  },
  {
    title: "Insightful Business Reports",
    animationData: onboarding2,
    description:
      "With Karobar App you can manage all your business customers and supplier wherever you are without worrying about an internet.",
  },
  {
    title: "Multi Businesses & Staffs",
    animationData: onboarding3,
    description:
      "With Karobar App you can manage all your business customers and supplier wherever you are without worrying about an internet.",
  },
  {
    title: "Secure & Reliable",
    animationData: onboarding4,
    description:
      "With Karobar App you can manage all your business customers and supplier wherever you are without worrying about an internet.",
  },
];

function LoginSlider() {
  const [index, setIndex] = useState(0);
  const sliderData = onboardings[index];

  return (
    <div className="space-y-6">
      <div className="flex gap-y-10 flex-col items-center">
        <Lottie
          className="w-[392px] h-[342px]"
          animationData={sliderData.animationData}
          onLoopComplete={() => {
            setIndex(index < onboardings.length - 1 ? index + 1 : 0);
          }}
        />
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
              ></button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export { LoginSlider };
