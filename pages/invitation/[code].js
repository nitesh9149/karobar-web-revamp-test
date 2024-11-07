import React, { Fragment, useState } from "react";
import {
  DarkModeImage,
  LightAndClassicModeImage,
} from "@/components/image-mode";
import { Button, ButtonLink, ButtonWithLoader } from "@/components/ui/button";
import {
  BodyLg,
  BodyMd,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";
import { REGION } from "@/config/region";
import { NextSeo } from "next-seo";
import Image from "next/image";
import Avatar from "@/components/avatar";
import { useRouter } from "next/router";
import {
  useHandleStaffInvitation,
  useInvitationDetail,
} from "@/features/staffs/queries-mutations";
import { getFirstCharUpperCase } from "@/utils";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { useUserStore } from "@/stores/user";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { RedirectLoader } from "@/components/redirect-loader";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";

export default function JoinPage() {
  const router = useRouter();
  const [status, setStatus] = useState(null);
  const { data, isError } = useInvitationDetail();
  const userBusinesses = useUserStore((state) => state.user.businesses);

  const { mutate, isPending, isSuccess } = useHandleStaffInvitation(status, {
    onSuccess: () => {
      if (status === "rejected") {
        let href;

        if (hasBusiness) {
          href = "/choose-account";
        } else {
          href = "/account-setup";
        }
        router.push(href);
      }
    },
  });

  function handleInvitationStatus(status) {
    if (isPending) return;
    setStatus(status);
    mutate({ status });
  }

  const showLoaderInAccept = status === "accepted" && isPending;
  const showLoaderInReject = status === "rejected" && isPending;
  const hasBusiness = userBusinesses.length > 0;

  return (
    <Fragment>
      <NextSeo title="Join Business" />

      {isSuccess && (
        <RedirectLoader>Redirecting to Dashboard...</RedirectLoader>
      )}

      <div className="bg-background md:bg-secondary py-10 px-6 scrollbar-thin h-full overflow-y-auto">
        {isError ? (
          <Empty className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 max-w-[400px]">
            <figure className="relative mx-auto aspect-square w-[300px]">
              <Image
                fill
                alt="Broken Transaction Link"
                src="/img/broken-link.png"
                className="h-full w-full object-contain"
              />
            </figure>
            <EmptyHeader>
              <EmptyTitle>Invalid Join Link</EmptyTitle>
              <EmptyDescription>
                The invitation link you received is invalid, please ask the
                business to send you the new link again.
              </EmptyDescription>
            </EmptyHeader>

            <EmptyFooter>
              <ButtonLink
                href={hasBusiness ? "/choose-account" : "/account-setup"}
              >
                {hasBusiness ? "Go to Choose Account" : "Go to Account Setup "}
              </ButtonLink>
            </EmptyFooter>
          </Empty>
        ) : (
          <div className="w-full md:max-w-[550px] md:p-12 bg-background rounded-5 md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:shadow-3 ">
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
              <HeadingXl>Invitation to join as {data.role}</HeadingXl>
              <BodyLg className="font-normal">
                Only join the business you know
              </BodyLg>
            </div>
            <div className="mt-8 mb-16 flex items-center  gap-x-2 border border-soft rounded-4 p-3">
              <Avatar
                size="2"
                src={data.logo}
                className="rounded-full"
                alt={`Business Logo of ${data.business_name}`}
                fallback={getFirstCharUpperCase(data.business_name)}
              />

              <div className="space-y-1">
                <HeadingMd>{data.business_name}</HeadingMd>
                <BodyMd className="text-default-secondary">
                  By {data.sent_by}
                </BodyMd>
              </div>
            </div>
            <div className="flex items-center gap-x-3 justify-between">
              <LogoutAlertDialog>
                <Button size="2" intent="danger">
                  Logout
                </Button>
              </LogoutAlertDialog>

              <div className="flex items-center gap-x-3">
                <ButtonWithLoader
                  size="2"
                  className="order-last"
                  iconStart={AcceptIcon}
                  disabled={showLoaderInReject}
                  disabledAndLoading={showLoaderInAccept}
                  onClick={() => handleInvitationStatus("accepted")}
                >
                  Accept
                </ButtonWithLoader>
                <ButtonWithLoader
                  size="2"
                  intent="dangerOutline"
                  iconStart={RejectIcon}
                  disabled={showLoaderInAccept}
                  disabledAndLoading={showLoaderInReject}
                  onClick={() => handleInvitationStatus("rejected")}
                >
                  Reject
                </ButtonWithLoader>
              </div>
            </div>
          </div>
        )}
      </div>
    </Fragment>
  );
}

function RejectIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="10"
      height="10"
      fill="none"
      viewBox="0 0 10 10"
    >
      <path
        fill="#E5484D"
        d="M5 5.933L1.733 9.2a.632.632 0 01-.466.183A.632.632 0 01.8 9.2a.632.632 0 01-.183-.467c0-.189.06-.344.183-.466L4.067 5 .8 1.733a.632.632 0 01-.183-.466c0-.19.06-.345.183-.467a.632.632 0 01.467-.183c.189 0 .344.06.466.183L5 4.067 8.267.8a.632.632 0 01.466-.183c.19 0 .345.06.467.183a.632.632 0 01.183.467.632.632 0 01-.183.466L5.933 5 9.2 8.267a.632.632 0 01.183.466.632.632 0 01-.183.467.632.632 0 01-.467.183.632.632 0 01-.466-.183L5 5.933z"
      ></path>
    </svg>
  );
}

function AcceptIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="12"
      height="8"
      fill="none"
      viewBox="0 0 12 8"
    >
      <path
        fill="#fff"
        d="M4.367 6.1l5.65-5.65a.65.65 0 01.475-.2c.183 0 .341.067.475.2.133.133.2.292.2.475a.649.649 0 01-.2.475L4.833 7.533a.64.64 0 01-.466.2.64.64 0 01-.467-.2L1.033 4.667a.62.62 0 01-.191-.475.68.68 0 01.208-.475.649.649 0 01.475-.2c.183 0 .342.066.475.2L4.367 6.1z"
      ></path>
    </svg>
  );
}

ProtectedLayoutWrapper(JoinPage);
