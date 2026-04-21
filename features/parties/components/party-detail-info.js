import { useRouter } from "next/router";
import { Skeleton } from "@/components/ui/skeleton";
import Avatar from "@/components/avatar";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { ManagePartyDropdownMenu } from "./manage-party-dropdown";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PdfIcon } from "@/components/icons";
import { Fragment } from "react";
import { getInitialsOfFirstTwoWords, isCurrentBusinessArchived } from "@/utils";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { SendReminderDropdown } from "./send-reminder-dropdown";
import { BALANCE_CLASSNAME_MAPPINGS, PARTY_STATUS } from "../constants";
import { getPartyStatus } from "../utils";
import { ImagePreview } from "@/components/image-preview";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { IconButtonLink } from "@/components/ui/icon-button";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";
import BannerAdSection from "@/features/banner-and-ads/componentss/banner-ad-section";

const BALANCE_LABEL_MAPPINGS = {
  [PARTY_STATUS.give]: "payable",
  [PARTY_STATUS.receive]: "receivable",
  [PARTY_STATUS.settled]: "settled",
};

function PartyDetailInfo({ partyDetail, isLoading }) {
  const router = useRouter();
  const { t } = useTranslation();
  const partyId = router.query.id;
  const currencyFormatter = useCurrencyPositionFormatter();

  const partyStatus = getPartyStatus(partyDetail?.balance);
  const balanceLabel = t(BALANCE_LABEL_MAPPINGS[partyStatus]);
  const balanceClassName = BALANCE_CLASSNAME_MAPPINGS[partyStatus];

  const isPermissionViewPartyReports =
    useStaffPermissionCheck("view_party_reports");

  const urlParams = new URLSearchParams();

  if (partyId) {
    urlParams.append("partyId", partyId);
  }
  if (partyDetail?.name) {
    urlParams.append("partyName", partyDetail?.name);
  }
  if (partyDetail?.address) {
    urlParams.append("partyAddress", partyDetail?.address);
  }
  if (partyDetail?.phone_number) {
    urlParams.append("partyPhoneNumber", partyDetail?.phone_number);
  }

  return (
    <Fragment>
      <NextSeo title={`${partyDetail?.name ?? ""} ${t("party")}`} />
      {isLoading ? (
        <div className="border-b border-border pb-6">
          <div className="flex gap-x-3">
            <Skeleton className="w-16 h-16 rounded-4" />
            <div className="space-y-1.5 flex-grow ">
              <Skeleton className="h-3 rounded-4 w-2/3" />
              <Skeleton className="h-2.5 rounded-4 w-1/2" />
              <Skeleton className="h-2.5 rounded-4 w-1/2" />
            </div>
          </div>
        </div>
      ) : (
        <div className="border-b border-border pb-6">
          <div className="flex justify-between">
            <div className="flex items-start gap-x-3">
              <ImagePreview src={[partyDetail.party_image]}>
                <Avatar
                  className="cursor-pointer"
                  alt={`Profile Picture for ${partyDetail.name}`}
                  src={partyDetail.party_image}
                  fallback={getInitialsOfFirstTwoWords(partyDetail.name)}
                />
              </ImagePreview>
              <div className="space-y-1.5">
                <HeadingLg className="break-all" as="h3">
                  {partyDetail.name}
                </HeadingLg>
                <BodyMd className="text-default-secondary">
                  {partyDetail?.address || partyDetail?.phone_number || "---"}
                </BodyMd>
              </div>
            </div>
            <div className="flex-shrink-0 space-y-1.5">
              <BodyMd className="text-right text-default-secondary">
                {balanceLabel}
              </BodyMd>

              <HeadingLg as="h4" className={balanceClassName}>
                {currencyFormatter(Math.abs(partyDetail.balance))}
              </HeadingLg>
            </div>
          </div>
          <div className="mt-4 flex gap-2.5">
            {!isCurrentBusinessArchived() && (
              <ManagePartyDropdownMenu
                canDelete={partyDetail?.can_delete}
                partyType={partyDetail?.party_type}
              />
            )}

            {/* <Tooltip>
              <TooltipTrigger asChild>
                <Button iconStart={GiftIcon} intent="outline" size="2">
                  <span className="max-w-[200px] truncate">
                    Invite {partyDetail.name}
                  </span>
                </Button>
              </TooltipTrigger>

              <TooltipContent
                className="max-w-[250px]"
                title={partyDetail.name}
              />
            </Tooltip> */}

            {!isLoading && isPermissionViewPartyReports && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButtonLink
                    intent="neutralOutline"
                    href={`/reports/party-statement?${urlParams}`}
                    onClick={() =>
                      mixpanel.trackViewPartyAction({ viewReport: true })
                    }
                  >
                    <PdfIcon />
                  </IconButtonLink>
                </TooltipTrigger>
                <TooltipContent title="partyReport" />
              </Tooltip>
            )}

            {!isCurrentBusinessArchived() && (
              <SendReminderDropdown
                isLinkSharingEnabled={partyDetail.share_link}
                shareCode={partyDetail.share_code}
                partyName={partyDetail.name}
                partyPhoneNumber={partyDetail.phone_number}
                partyBalance={partyDetail?.balance}
              />
            )}
          </div>
          <BannerAdSection
            bannerSectionName="webPartyDetailsPage"
            className="h-[64px] mt-6"
          />
        </div>
      )}
    </Fragment>
  );
}

export { PartyDetailInfo };

function GiftIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="15"
      height="15"
      fill="none"
      viewBox="0 0 15 15"
    >
      <g clipPath="url(#clip0_2159_15408)">
        <path
          fill="#E76283"
          d="M7.59 3.317S9.343-.58 10.989.615c2.275 1.652-.05 2.874-.05 2.874l-3.35-.172z"
        ></path>
        <path
          fill="#D44F70"
          d="M9.283 3.631s1.627-1.777 2.048-1.274c.424.506-2.048 1.274-2.048 1.274zm2.48-1.996s-.585-.572-1.974.894c0 0 1.18-1.703 1.974-.894z"
        ></path>
        <path
          fill="#E76283"
          d="M7.743 3.317S5.99-.58 4.344.615c-2.275 1.652.05 2.874.05 2.874l3.349-.172z"
        ></path>
        <path
          fill="#D44F70"
          d="M10.989.776c.7.509.962.977.995 1.381.033-.437-.2-.962-.995-1.54-1.646-1.194-3.4 2.702-3.4 2.702l.075.003c.35-.714 1.878-3.596 3.325-2.546z"
        ></path>
        <path
          fill="#D44F70"
          d="M4.344.776C5.791-.274 7.32 2.608 7.67 3.322l.074-.003S5.991-.577 4.344.618c-.795.577-1.028 1.102-.995 1.54.03-.405.295-.873.995-1.382z"
        ></path>
        <path
          fill="#D44F70"
          d="M6.05 3.631S4.423 1.854 4.002 2.357C3.582 2.86 6.05 3.63 6.05 3.63zM3.57 1.635s.585-.572 1.975.894c0 0-1.182-1.703-1.975-.894z"
        ></path>
        <path fill="#F4CE14" d="M.721 3.049h13.89v2.718H.722V3.049z"></path>
        <path fill="#F98F87" d="M.721 3.049h13.89v.248H.722V3.05z"></path>
        <path
          fill="#F4CE14"
          d="M1.292 5.767v7.765c0 .413.334.747.747.747h11.255a.746.746 0 00.746-.747V5.767H1.292z"
        ></path>
        <path fill="#CDBA00" d="M1.292 5.767h12.745v.754H1.292v-.754z"></path>
        <path fill="#E76283" d="M6.13 3.049h3.076v11.23H6.13V3.049z"></path>
      </g>
      <defs>
        <clipPath id="clip0_2159_15408">
          <path
            fill="#fff"
            d="M0 0H14V14H0z"
            transform="translate(.667 .333)"
          ></path>
        </clipPath>
      </defs>
    </svg>
  );
}
