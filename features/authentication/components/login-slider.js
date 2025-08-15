import { cn } from "@/utils";
import React, { useEffect, useState } from "react";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import RegionImage from "@/components/region-image";
import { useTranslation } from "next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";

function LoginSlider({ country }) {
  const { t } = useTranslation();
  const [activeSliderNo, setActiveSliderNo] = useState(1);

  const isCountryNepal = country.code === "np";

  useEffect(() => {
    let id = setInterval(() => {
      setActiveSliderNo((n) => (n === 4 ? 1 : n + 1));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center">
        <figure className="w-full aspect-[1/0.6] relative ">
          <RegionImage
            fill
            unoptimized
            alt={t(`onboardingTitle${activeSliderNo}`)}
            className="w-full h-full object-contain"
            src={
              isCountryNepal
                ? `login-slider-${activeSliderNo}.png`
                : `/img/login-slider-${activeSliderNo}.png`
            }
            absolute={!isCountryNepal}
          />
        </figure>

        <div className="text-center max-w-[420px] w-full space-y-2">
          <HeadingLg as="h2" className="text-24">
            {t(`onboardingTitle${activeSliderNo}`)}
          </HeadingLg>
          <BodyMd as="p" className="text-default-secondary">
            {t(`onboardingDesc${activeSliderNo}`)}
          </BodyMd>
        </div>
      </div>

      <ol className="flex justify-center gap-x-2.5">
        {[...Array(4).keys()].map((_, index) => {
          const sliderNo = index + 1;
          const active = activeSliderNo == sliderNo;
          return (
            <li key={index}>
              <button
                onClick={() => setActiveSliderNo(sliderNo)}
                aria-label={`Move to onboarding slider at position ${index}`}
                className={cn(
                  "w-2 h-2 transition-all duration-200 rounded-full bg-surface",
                  active && "w-4 bg-fill-primary",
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
