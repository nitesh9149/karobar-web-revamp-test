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
import { cn, getFirstLetter } from "@/utils";
import { useAuth } from "@/context/auth";
import Avatar from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { LogoutIcon } from "@/components/icons";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { useBusiness } from "@/context/business";
import { useRouter } from "next/router";
import { Fragment } from "react";
import { NextSeo } from "next-seo";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { PROFILE_TYPES } from "@/components/profile-type-radio-group";
import { ProtectedLayoutWrapper } from "@/layouts/protected";

function ChooseAccountPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    business: selectedBusiness,
    setBusinessInfo,
    count,
    setCount,
  } = useBusiness();
  const businesses = user.businesses;

  return (
    <Fragment>
      <NextSeo title="Choose Account" />
      {/* <button onClick={() => setCount((count) => count + 1)}>
        The count is {count}
      </button> */}
      <div
        className={cn(
          "2xl:flex items-center justify-center relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto ",
          businesses.length <= 2 && "md:flex"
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
            <HeadingXl>Select Profile Choose an account to continue</HeadingXl>
            <BodyLg className="text-default-secondary">
              Select account to continue
            </BodyLg>
          </div>

          <ButtonRadioGroup
            value={selectedBusiness}
            onValueChange={(data) => {
              console.log([data]);
              setBusinessInfo(data);
            }}
            className="mt-8 max-h-[520px] overflow-y-auto scrollbar-none flex flex-col space-y-4"
          >
            {businesses.map((business) => {
              const active =
                business.business.idx === selectedBusiness?.business?.idx;
              return (
                <ButtonRadioItem
                  key={business.business.idx}
                  value={business}
                  className="flex items-center p-4 rounded-5 justify-start gap-x-3"
                  intent={active ? "primaryAccentBordered" : "outline"}
                  onClick={() => {
                    router.push("/");
                  }}
                >
                  <Avatar
                    src={business.business.photo}
                    size="2"
                    fallback={getFirstLetter(business.business.name)}
                    className="rounded-full"
                  />
                  <div className="flex text-left flex-col gap-y-1">
                    <HeadingSm>{business.business.name}</HeadingSm>
                    <BodySm className="flex items-center gap-x-1">
                      <span className="capitalize">
                        {business.business.profileType}
                      </span>
                      {PROFILE_TYPES.BUSINESS ===
                      business.business.profileType ? (
                        <Fragment>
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
                          <span>{business.role}</span>
                        </Fragment>
                      ) : null}
                    </BodySm>
                  </div>
                </ButtonRadioItem>
              );
            })}
          </ButtonRadioGroup>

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
    </Fragment>
  );
}

ProtectedLayoutWrapper(ChooseAccountPage);
export default ChooseAccountPage;
