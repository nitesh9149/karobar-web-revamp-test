import {
  PersonalCallOutCardCtaButton,
  SliderItem,
} from "./personal-call-out-card-slider";
import { BodyMd, HeadingLg } from "../ui/typography";

function ProfileSetUpCalloutCard() {
  return (
    <SliderItem
      style={{
        background: "linear-gradient(180deg, #26A579 0%, #129165 100%)",
      }}
    >
      <div className="transition-all flex items-center justify-center self-center w-[90px] h-[90px] flex-shrink-0 rounded-full">
        <div className="flex items-center justify-center w-[90%] bg-[#26A579]  aspect-square rounded-inherit">
          <BodyMd as="p" className="text-primary-on-bg-fill">
            <span>30</span>
            <span>%</span>
          </BodyMd>
        </div>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <HeadingLg className="text-primary-on-bg-fill">
            Complete your Profile
          </HeadingLg>
          <BodyMd className="text-primary-on-bg-fill opacity-80">
            You can use more app features after completing your business
            profile.
          </BodyMd>
        </div>
        <PersonalCallOutCardCtaButton>
          Complete Profile
        </PersonalCallOutCardCtaButton>
      </div>
    </SliderItem>
  );
}

export { ProfileSetUpCalloutCard };
