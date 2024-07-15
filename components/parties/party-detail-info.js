import { useRouter } from "next/router";
import { usePartyDetail } from "@/query-mutations/parties";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { Skeleton } from "../ui/skeleton";
import Avatar from "../avatar";
import { BodyMd, HeadingLg } from "../ui/typography";
import { ManagePartyDropdownMenu } from "./manage-party-dropdown";
import { Button } from "../ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { IconButton } from "../ui/icon-button";
import { GiftIcon, PdfIcon } from "../icons";
import { Fragment } from "react";
import { NextSeo } from "next-seo";
import { getFirstCharUpperCase } from "@/utils";

function PartyDetailInfo() {
  const router = useRouter();
  const partyId = router.query.id;
  const currencyFormatter = useCurrencyPositionFormatter();
  const { data: partyDetail, isLoading } = usePartyDetail(partyId);

  const [balanceLabel, balanceClassName] = getBalanceTypeAndClassName(
    partyDetail?.balance
  );

  return (
    <Fragment>
      <NextSeo title={`${partyDetail?.name ?? ""} Party`} />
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
            <div className="flex gap-x-3">
              <Avatar
                alt={`Profile Picture for ${partyDetail.name}`}
                src={partyDetail.image}
                fallback={getFirstCharUpperCase(partyDetail.name)}
              />
              <div className="space-y-1.5">
                <HeadingLg as="h3">{partyDetail.name}</HeadingLg>
                <BodyMd className="text-default-secondary">
                  {partyDetail.phone_number ?? "---"}
                </BodyMd>
              </div>
            </div>
            <div className="space-y-1.5">
              <BodyMd className="text-right text-default-secondary">
                {balanceLabel}
              </BodyMd>
              <HeadingLg as="h4" className={balanceClassName}>
                {currencyFormatter(Math.abs(partyDetail.balance))}
              </HeadingLg>
            </div>
          </div>

          <div className="mt-4 flex gap-2.5">
            <ManagePartyDropdownMenu canDelete={partyDetail?.can_delete} />
            <Tooltip>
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
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton intent="neutralOutline">
                  <PdfIcon />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent title="Party Report" />
            </Tooltip>

            {/* <SendReminderDropdown /> */}
          </div>
        </div>
      )}
    </Fragment>
  );
}

function getBalanceTypeAndClassName(balance) {
  const balanceType =
    balance === 0 ? "settled" : balance < 0 ? "give" : "recieve";
  const balanceClassName =
    balanceType === "settled"
      ? "text-default"
      : balanceType === "give"
      ? "text-error-hover"
      : "text-primary-hover";

  const balanceLabel =
    balanceType === "give"
      ? "Payable"
      : balanceType === "recieve"
      ? "Recievable"
      : balanceType === "settled"
      ? "Settled"
      : "settled";

  return [balanceLabel, balanceClassName];
}

export { PartyDetailInfo };
