import { GiftIcon, PdfIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import Avatar from "@/components/avatar";
import { Transactions } from "@/components/parties/transactions";
import { SendReminderDropdown } from "@/components/parties/send-reminder-dropdown";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PartiesLayoutWrapper } from "@/layouts/parties";
import { useRouter } from "next/router";
import { Fragment } from "react";
import { NextSeo } from "next-seo";
import { usePartyDetail } from "@/query-mutations/parties";
import { getFirstLetterOfEveryWord } from "@/utils";
import { ManagePartyDropdownMenu } from "@/components/parties/manage-party-dropdown";

export default function PartyDetailPage() {
  const router = useRouter();
  const partyId = router.query.id;
  const { data: partyDetail, isLoading } = usePartyDetail(partyId);

  const balanceType =
    partyDetail?.balance === 0
      ? "settled"
      : partyDetail?.balance < 0
      ? "give"
      : "recieve";

  const balanceClassName =
    balanceType === "settled"
      ? "text-default"
      : balanceType === "give"
      ? "text-error-hover"
      : "text-primary-hover";

  return (
    <Fragment>
      <NextSeo title={`${partyDetail?.name ?? ""} Party`} />
      <section className="p-6 bg-background">
        {isLoading ? (
          <p>loading...</p>
        ) : (
          <div className="border-b border-border pb-6">
            <div className="flex justify-between">
              <div className="flex gap-x-3">
                <Avatar
                  alt={`Profile Picture for ${partyDetail.name}`}
                  fallback={getFirstLetterOfEveryWord(partyDetail.name)}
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
                  {balanceType === "give"
                    ? "Payable"
                    : balanceType === "recieve"
                    ? "Recievable"
                    : balanceType === "settled"
                    ? "Settled"
                    : "settled"}
                </BodyMd>
                <HeadingLg as="h4" className={balanceClassName}>
                  Rs. {partyDetail.balance}
                </HeadingLg>
              </div>
            </div>

            <div className="mt-4 flex gap-2.5">
              <ManagePartyDropdownMenu settled={balanceType === "settled"} />
              <Button iconStart={GiftIcon} intent="outline" size="2">
                Invite Nisha
              </Button>
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButton intent="neutralOutline" label="">
                    <PdfIcon />
                  </IconButton>
                </TooltipTrigger>
                <TooltipContent title="Party Report" />
              </Tooltip>
              <SendReminderDropdown />
            </div>
          </div>
        )}
        <Transactions />
      </section>
    </Fragment>
  );
}

PartiesLayoutWrapper(PartyDetailPage);
