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
import Avatar from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { LogoutIcon } from "@/components/icons";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { Fragment, useState } from "react";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { PROFILE_TYPES } from "@/data/constants";
import { useUserStore } from "@/stores/user";
import { RedirectLoader } from "@/components/redirect-loader";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useBusinessStore } from "@/stores/business";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";
import RegionImage from "@/components/region-image";
import { NextSeo } from "@/lib/next-seo";

function ChooseAccountPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [account, setAccount] = useState(null);

  const user = useUserStore((state) => state.user);
  const businesses = user.businesses;
  const switchBusiness = useBusinessStore((state) => state.switchBusiness);

  return (
    <Fragment>
      <NextSeo title="chooseAccount" />
      {account && <RedirectLoader>Redirecting to Dashboard...</RedirectLoader>}
      <div
        className={cn(
          "items-center justify-center relative bg-background md:bg-secondary py-10 px-6 scrollbar-thin h-full overflow-y-auto",
        )}
      >
        <div className="md:p-12 mx-auto md:shadow-3 bg-background rounded-5 max-w-[550px] w-full">
          <div className="mb-16">
            <LightAndClassicModeImage>
              <RegionImage
                alt="Logo for karobar"
                width={132}
                height={24}
                src="logo-light.png"
              />
            </LightAndClassicModeImage>
            <DarkModeImage>
              <RegionImage
                alt="Logo for karobar"
                width={132}
                height={24}
                src="logo-dark.png"
              />
            </DarkModeImage>
          </div>

          <div className="space-y-2">
            <HeadingXl>{t("selectProfile")}</HeadingXl>
            <BodyLg className="text-default-secondary">
              {t("chooseAccountToContinue")}
            </BodyLg>
          </div>
          <div className="md:pl-12 md:-ml-12 py-1.5 flex flex-col gap-y-4 mt-8 pr-1 max-h-[485px] overflow-y-auto scrollbar-thin ">
            {businesses.map((business) => {
              const active = business.business.idx === account?.business?.idx;
              return (
                <Button
                  key={business.business.idx}
                  className="flex items-start p-4 rounded-5 justify-start gap-x-3"
                  intent={active ? "primaryAccentBordered" : "outline"}
                  onClick={() => {
                    setAccount(business);
                    mixpanel.trackSwitchProfile();
                    switchBusiness(business.business.idx, () => {
                      // // Next.js caches the response so that we don't make further request
                      // // for the same source but we want our middleware logic to run for further
                      // // request to the same resource. In order to do that we will request for
                      // // new resource everytime by providing a params which will change every time
                      // // the following code is invoked
                      // router.replace(`/?profile=${Date.now() + Math.random()}`);
                      // queryClient.removeQueries({ queryKey: ["business"] });
                      router.reload();
                    });
                  }}
                >
                  <Avatar
                    size="2"
                    className="rounded-full"
                    src={business.business.photo}
                    fallback={getFirstLetter(business.business.name)}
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
                </Button>
              );
            })}
          </div>

          <LogoutAlertDialog>
            <Button
              iconStart={LogoutIcon}
              className="p-0 mt-14"
              intent="plainError"
            >
              {t("logOut")}
            </Button>
          </LogoutAlertDialog>
        </div>
      </div>
    </Fragment>
  );
}

ProtectedLayoutWrapper(ChooseAccountPage);
export default ChooseAccountPage;
