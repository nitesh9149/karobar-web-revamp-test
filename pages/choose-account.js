import { REGION } from "@/config/region";
import Image from "next/image";
import {
  DarkModeImage,
  LightAndClassicModeImage,
} from "@/components/image-mode";
import {
  BodyLg,
  BodySm,
  HeadingSm,
  HeadingXl,
} from "@/components/ui/typography";
import { cn, getFirstLetterOfEveryWord } from "@/utils";
import { useAuth } from "@/context/auth";
import Avatar from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { LogoutIcon } from "@/components/icons";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";

function ChooseAccountPage() {
  const { user } = useAuth();
  const businesses = user.businesses;
  console.log({ businesses });
  return (
    <div
      className={cn(
        "2xl:flex items-center justify-center relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto ",
        false && "md:flex"
      )}
    >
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

        <div className="space-y-2">
          <HeadingXl>Choose your Account</HeadingXl>
          <BodyLg className="text-default-secondary">
            Select account to continue
          </BodyLg>
        </div>

        <ul className="mt-8 space-y-4">
          {businesses.map(({ role, business }) => (
            <li
              key={business.idx}
              className="flex items-center gap-x-3 p-4 rounded-5 border border-soft"
            >
              <Avatar
                src={business.photo}
                size="2"
                fallback={getFirstLetterOfEveryWord(business.name)}
                className="rounded-full"
              />
              <div className="flex flex-col gap-y-1">
                <HeadingSm>{business.name}</HeadingSm>
                <BodySm className="flex items-center gap-x-1">
                  <span className="capitalize">{business.profileType}</span>
                  <svg
                    className="text-icon-disabled"
                    xmlns="http://www.w3.org/2000/svg"
                    width="4"
                    height="4"
                    viewBox="0 0 4 4"
                    fill="none"
                  >
                    <circle cx="2" cy="2" r="2" fill="currentColor" />
                  </svg>
                  <span>{role}</span>
                </BodySm>
              </div>
            </li>
          ))}
        </ul>

        <LogoutAlertDialog>
          <Button
            iconStart={LogoutIcon}
            className="p-0 mt-14"
            intent="plainError"
          >
            Logout
          </Button>
        </LogoutAlertDialog>
      </div>
    </div>
  );
}

export default ChooseAccountPage;
