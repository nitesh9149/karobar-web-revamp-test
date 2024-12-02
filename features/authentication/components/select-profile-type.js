import { useEffect } from "react";
import Image from "next/image";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { BodyLg, BodyMd, HeadingXl } from "@/components/ui/typography";
import {
  DarkModeImage,
  LightAndClassicModeImage,
} from "@/components/image-mode";
import { ProfileTypeRadioGroup } from "@/components/profile-type-radio-group";
import { REGION } from "@/config/region";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { LogoutIcon } from "@/components/icons";
import mixpanel from "@/lib/mixpanel";

function SelectProfileType({ profileType, setProfileType, afterSubmit }) {
  function handleFormSubmit(event) {
    event.preventDefault();
    afterSubmit();
  }

  useEffect(() => {
    mixpanel.trackSelectProfile({ profile: profileType });
  }, [profileType]);

  return (
    <div className="md:p-12 mx-auto md:shadow-3 bg-background rounded-5  max-w-[550px] w-full">
      <div className="mb-16">
        <LightAndClassicModeImage>
          <Image
            alt="Logo for karobar"
            width={132}
            height={24}
            src={REGION.logo.light}
          />
        </LightAndClassicModeImage>
        <DarkModeImage>
          <Image
            alt="Logo for karobar"
            width={132}
            height={24}
            src={REGION.logo.dark}
          />
        </DarkModeImage>
      </div>
      <form onSubmit={handleFormSubmit}>
        <div className="space-y-2">
          <HeadingXl>Select Your Profile</HeadingXl>
          <BodyLg as="p" className="font-normal text-default-secondary">
            What will you use the app mostly for?
          </BodyLg>
        </div>
        <div className="mt-8">
          <ProfileTypeRadioGroup
            value={profileType}
            onValueChange={setProfileType}
          />
        </div>
        <div className="mt-8 p-4 bg-secondary flex gap-3 rounded-4">
          <span aria-hidden className="text-icon-icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
            >
              <mask
                id="mask0_6339_22486"
                style={{ maskType: "alpha" }}
                width="24"
                height="24"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="currentColor" d="M0 0H24V24H0z"></path>
              </mask>
              <g mask="url(#mask0_6339_22486)">
                <path
                  fill="currentColor"
                  d="M12 17c.283 0 .52-.096.713-.288A.968.968 0 0013 16v-4a.968.968 0 00-.287-.713A.968.968 0 0012 11a.968.968 0 00-.713.287A.968.968 0 0011 12v4c0 .283.096.52.287.712.192.192.43.288.713.288zm0-8c.283 0 .52-.096.713-.287A.967.967 0 0013 8a.967.967 0 00-.287-.713A.968.968 0 0012 7a.968.968 0 00-.713.287A.967.967 0 0011 8c0 .283.096.52.287.713.192.191.43.287.713.287zm0 13a9.738 9.738 0 01-3.9-.788 10.099 10.099 0 01-3.175-2.137c-.9-.9-1.612-1.958-2.137-3.175A9.738 9.738 0 012 12c0-1.383.263-2.683.788-3.9a10.099 10.099 0 012.137-3.175c.9-.9 1.958-1.612 3.175-2.137A9.738 9.738 0 0112 2c1.383 0 2.683.263 3.9.788a10.098 10.098 0 013.175 2.137c.9.9 1.613 1.958 2.137 3.175A9.738 9.738 0 0122 12a9.738 9.738 0 01-.788 3.9 10.098 10.098 0 01-2.137 3.175c-.9.9-1.958 1.613-3.175 2.137A9.738 9.738 0 0112 22z"
                ></path>
              </g>
            </svg>
          </span>
          <BodyMd className="text-14">
            You can also create & manage multiple profiles from the homepage
            later.
          </BodyMd>
        </div>
        <div className="mt-16 flex items-center justify-between">
          <LogoutAlertDialog>
            <Button size="2" intent="plainError" iconStart={LogoutIcon}>
              Logout
            </Button>
          </LogoutAlertDialog>
          <ButtonWithLoader size="2" type="submit">
            Continue
          </ButtonWithLoader>
        </div>
      </form>
    </div>
  );
}

export { SelectProfileType };
