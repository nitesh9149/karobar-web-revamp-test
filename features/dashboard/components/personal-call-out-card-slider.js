"use client";

import { forwardRef, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ProfileSetUpCalloutCard } from "./profile-setup-callout-card";
import { AddPhoneNumberCalloutCard } from "./add-phone-number-callout-card";
import VisuallyHidden from "../../../components/ui/visually-hidden";
import { Button } from "../../../components/ui/button";
import { cn } from "@/utils";
import { useUserStore } from "@/stores/user";

function PersonalCallOutCardSlider() {
  const containerRef = useRef();
  const user = useUserStore((state) => state.user);
  const [activeIndex, setActiveIndex] = useState(0);

  return null;
  // useEffect(() => {
  //   const sliderItemNodes = containerRef.current.childNodes;
  //   sliderItemNodes.forEach((sliderItemNode) => {
  //     const interactiveElements = sliderItemNode.querySelectorAll("button, a");
  //     const tabIndex = sliderItemNodes[activeIndex] !== sliderItemNode ? -1 : 0;
  //     interactiveElements.forEach((interactiveElement) => {
  //       interactiveElement.setAttribute("tabIndex", tabIndex);
  //     });
  //   });
  // }, [activeIndex]);

  const phoneNumber = user.phoneNumber;
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-6">
        <motion.div
          className="flex"
          transition={{
            duration: 0.7,
            ease: [0.32, 0.72, 0, 1],
          }}
          ref={containerRef}
          animate={{ x: `${-activeIndex * 100}%` }}
        >
          <ProfileSetUpCalloutCard />
          {!phoneNumber && <AddPhoneNumberCalloutCard />}
        </motion.div>
      </div>

      <div className="flex gap-x-2">
        {[...Array(phoneNumber ? 1 : 2).keys()].map((id, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={id}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "transition-all duration-200 w-2 h-2 rounded-full bg-surface",
                isActive && "bg-fill-primary-hover w-6"
              )}
            >
              <VisuallyHidden>Activate {id + 1} Slider</VisuallyHidden>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SliderItem({ className, ...props }) {
  return (
    <div
      className={cn(
        "flex-shrink-0 flex-grow-0 basis-full flex gap-x-6 p-6",
        className
      )}
      {...props}
    />
  );
}

const PersonalCallOutCardCtaButton = forwardRef(
  ({ className, ...props }, ref) => {
    return (
      <Button
        ref={ref}
        intent="none"
        className={cn(
          "border border-[#ffffff26] hover:border-[#ffffff33] bg-transparent hover:bg-[#ffffff1a] text-primary-on-bg-fill",
          className
        )}
        size="2"
        {...props}
      />
    );
  }
);

PersonalCallOutCardCtaButton.displayName = "PersonalCallOutCardCtaButton";

export { PersonalCallOutCardSlider, SliderItem, PersonalCallOutCardCtaButton };
