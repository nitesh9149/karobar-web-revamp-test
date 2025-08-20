import { cn } from "@/utils";
import { forwardRef, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BusinessProfileSetUpCalloutCard } from "../../business/components/profile-setup-callout-card";
import VisuallyHidden from "@/components/ui/visually-hidden";
import { Button } from "@/components/ui/button";
import { AddUserPhoneNumberCalloutCard } from "@/features/user/components/add-phone-number-callout-card";
import { useBusinessStore } from "@/stores/business";
import { useUserStore } from "@/stores/user";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { region } from "@/config/region";
import { useUserCountry } from "@/hooks/use-user-country";

function PersonalCallOutCardSlider() {
  const containerRef = useRef();
  const userCountry = useUserCountry();
  const [activeIndex, setActiveIndex] = useState(0);
  const business = useBusinessStore((state) => state.business);
  const userPhoneNumber = useUserStore((state) => state.user.phoneNumber);

  const businessProfileSetupComplete = [
    "businessType",
    "province",
    "district",
    "municipality",
    "address",
  ].every((key) => business[key]);

  const isPermissionEditBusiness = useStaffPermissionCheck("edit_business");

  useEffect(() => {
    const sliderItemNodes = containerRef.current?.childNodes;
    sliderItemNodes?.forEach((sliderItemNode) => {
      const interactiveElements = sliderItemNode.querySelectorAll("button, a");
      const tabIndex = sliderItemNodes[activeIndex] !== sliderItemNode ? -1 : 0;
      interactiveElements.forEach((interactiveElement) => {
        interactiveElement.setAttribute("tabIndex", tabIndex);
      });
    });
  }, [activeIndex]);

  if (!isPermissionEditBusiness && userPhoneNumber) return null;

  return (businessProfileSetupComplete ||
    !userCountry.enableBusinessLocation) &&
    userPhoneNumber ? null : (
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
          {businessProfileSetupComplete ||
          !userCountry.enableBusinessLocation ? null : (
            <BusinessProfileSetUpCalloutCard />
          )}
          {!userPhoneNumber && <AddUserPhoneNumberCalloutCard />}
        </motion.div>
      </div>

      {!userCountry.enableBusinessLocation ||
      businessProfileSetupComplete ||
      userPhoneNumber ? null : (
        <div className="flex gap-x-2">
          {[...Array(2).keys()].map((id, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={id}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "transition-all duration-200 w-2 h-2 rounded-full bg-surface",
                  isActive && "bg-fill-primary-hover w-6",
                )}
              >
                <VisuallyHidden>Go to Slider {id + 1}</VisuallyHidden>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SliderItem({ className, ...props }) {
  return (
    <div
      className={cn(
        "bg-secondary flex-shrink-0 flex-grow-0 basis-full flex gap-x-4 p-4",
        className,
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
        className={cn("rounded-4 bg-surface text-default", className)}
        size="2"
        {...props}
      />
    );
  },
);

PersonalCallOutCardCtaButton.displayName = "PersonalCallOutCardCtaButton";

export { PersonalCallOutCardSlider, SliderItem, PersonalCallOutCardCtaButton };
