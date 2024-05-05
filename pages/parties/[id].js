import { GiftIcon, ManagePartyIcon, PdfIcon } from "@/components/icons";
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import Avatar from "@/components/avatar";
import { Transactions } from "@/components/parties/transactions";
import { SendReminderDropdown } from "@/components/parties/send-reminder-dropdown";
import { ManagePartyAlertDialog } from "@/components/parties/manage-party-alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PartiesLayoutWrapper } from "@/layouts/parties";
import { useRouter } from "next/router";
import { Fragment } from "react";
import { NextSeo } from "next-seo";

export default function PartyDetailPage() {
  const router = useRouter();
  const partyId = router.query.id;
  return (
    <Fragment>
      <NextSeo title={`Party ${partyId}`} />
      <section className="p-6 bg-background">
        <div className="border-b border-border pb-6">
          <div className="flex justify-between">
            <div className="flex gap-x-3">
              <Avatar alt="Profile Picture for Nisha Gautam" fallback="NG" />
              <div className="space-y-1.5">
                <HeadingLg as="h3">Nisha Gautam {partyId} </HeadingLg>
                <BodyMd className="text-default-secondary">9812345678</BodyMd>
              </div>
            </div>
            <div className="space-y-1.5">
              <BodyMd className="text-default-secondary">Receivable</BodyMd>
              <HeadingLg as="h4" className="text-primary-hover">
                Rs. 67,890
              </HeadingLg>
            </div>
          </div>
          <div className="mt-4 flex gap-2.5">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button iconStart={ManagePartyIcon} intent="outline" size="2">
                  Manage Party
                </Button>
              </AlertDialogTrigger>
              <ManagePartyAlertDialog />
            </AlertDialog>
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
        <Transactions />
      </section>
    </Fragment>
  );
}

PartiesLayoutWrapper(PartyDetailPage);
