import React, { Fragment, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  ReminderIcon,
  SendNotificationIcon,
  ShareIcon,
  WhatsAppIcon,
} from "@/components/icons";
import {
  Dialog,
  DialogContentBasic,
  DialogContentBordered,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { writeToClipboard } from "@/utils";
import { useRouter } from "next/router";
import { useToast } from "@/hooks/use-toast";
import {
  useChangePartyShareCode,
  useCreateOrUpdateParty,
  useEnableShareLinkAndGenerateShareCode,
} from "../queries-mutations";
import { PARTY_STATUS } from "../constants";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useBusinessDetail } from "@/features/business/queries-mutations";
import { getPartyStatus } from "../utils";
import { AddEditReminderForm } from "@/features/reminders/components/add-edit-reminder-form";
import { useBusinessStore } from "@/stores/business";

const WHATS_APP_LINE_BREAK = "%0a";

function SendReminderDropdown({
  name,
  phoneNumber,
  balance = 0,
  isLinkSharingEnabled,
  shareCode,
}) {
  const { toast } = useToast();
  const business = useBusinessStore((state) => state.business);
  const { data: businessDetail } = useBusinessDetail();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const [shareTransactionLinkDialogOpen, setShareTransactionLinkDialogOpen] =
    useState(false);

  const dateFormatter = useDateFormatter();
  const currencyFormatter = useCurrencyPositionFormatter();

  const balanceType = getPartyStatus(balance);
  const businessName = business.business.name;
  const currentDate = dateFormatter(Date.now());
  const formattedBalance = currencyFormatter(Math.abs(balance));

  const businessAddress = businessDetail?.address ?? "";

  let composedMessage;
  let reminderTitle;

  if (balanceType === PARTY_STATUS.settled) {
    composedMessage = `Dear ${name}, our payment balance is now settled as on ${currentDate} ${WHATS_APP_LINE_BREAK}Thank you!${WHATS_APP_LINE_BREAK}${businessName}${WHATS_APP_LINE_BREAK}${businessAddress}`;
    reminderTitle = "";
  } else if (balanceType === PARTY_STATUS.recieve) {
    reminderTitle = `Collect ${formattedBalance} from ${name}`;
    composedMessage = `Dear ${name}, you have ${formattedBalance} left to pay as on ${currentDate} ${WHATS_APP_LINE_BREAK}Thank you!${WHATS_APP_LINE_BREAK}${businessName}${WHATS_APP_LINE_BREAK}${businessAddress}`;
  } else if (balanceType === PARTY_STATUS.give) {
    reminderTitle = `Pay ${formattedBalance} to ${name}`;
    composedMessage = `Dear ${name}, I have ${formattedBalance} left to pay as on ${currentDate} ${WHATS_APP_LINE_BREAK}Thank you!${WHATS_APP_LINE_BREAK}${businessName}${WHATS_APP_LINE_BREAK}${businessAddress}`;
  }

  return (
    <Fragment>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger className="ml-auto" asChild>
          <Button size="2" intent="outline" iconStart={SendNotificationIcon}>
            Send Reminder
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          hidden={reminderDialogOpen || shareTransactionLinkDialogOpen}
        >
          <DropdownMenuItem
            onSelect={() => {
              if (!phoneNumber) {
                toast({
                  intent: "destructiveOutline",
                  title:
                    "Please add party phone number to send Whatsapp message",
                });
                return;
              }

              // open in new tab

              window.open(
                `https://web.whatsapp.com/send/?phone=${phoneNumber}&text=${composedMessage}`,
                "_blank"
              );
            }}
          >
            <DropdownMenuIcon>
              <WhatsAppIcon />
            </DropdownMenuIcon>
            WhatsApp
          </DropdownMenuItem>

          <Dialog
            open={reminderDialogOpen}
            onOpenChange={(open) => {
              if (open === false) {
                setDropdownOpen(false);
              }
              setReminderDialogOpen(open);
            }}
          >
            <DialogTrigger asChild>
              <DropdownMenuItem
                onSelect={(event) => {
                  event.preventDefault();
                }}
              >
                <DropdownMenuIcon>
                  <ReminderIcon />
                </DropdownMenuIcon>
                Set Reminder
              </DropdownMenuItem>
            </DialogTrigger>

            <DialogContentBordered
              className="max-w-[600px]"
              title="Add New Reminder"
            >
              <div>
                <AddEditReminderForm
                  mode="Add"
                  reminderDetail={{ title: reminderTitle, type: "payment" }}
                  onSaveReminder={() => {
                    setDropdownOpen(false);
                    setReminderDialogOpen(false);
                  }}
                />
              </div>
            </DialogContentBordered>
          </Dialog>

          <Dialog
            open={shareTransactionLinkDialogOpen}
            onOpenChange={(open) => {
              if (open === false) {
                setDropdownOpen(false);
              }

              setShareTransactionLinkDialogOpen(open);
            }}
          >
            <DialogTrigger asChild>
              <DropdownMenuItem
                onSelect={(event) => event.preventDefault()}
                className="text-primary font-medium"
              >
                <DropdownMenuIcon className="text-icon-primary">
                  <ShareIcon />
                </DropdownMenuIcon>
                Share Transaction Link
              </DropdownMenuItem>
            </DialogTrigger>
            <ShareTransactionLinkDialog
              shareCode={shareCode}
              isLinkSharingEnabled={isLinkSharingEnabled}
            />
          </Dialog>
        </DropdownMenuContent>
      </DropdownMenu>
    </Fragment>
  );
}

function ShareTransactionLinkDialog({
  isLinkSharingEnabled,
  shareCode: partyShareCode,
}) {
  const router = useRouter();
  const partyId = router.query.id;

  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [shareCode, setShareCode] = useState(partyShareCode);

  console.log({ isLinkSharingEnabled });

  const updatePartyMutation = useCreateOrUpdateParty({
    editMode: true,
    onSuccess() {
      toast({
        title: "Turn off Link Sharing",
      });
    },
  });

  const enableShareLinkAndGenerateShareCodeMutation =
    useEnableShareLinkAndGenerateShareCode(partyId, {
      onSuccess(data) {
        setShareCode(data.share_code);
        toast({
          title: "Enabled Link Sharing",
        });
      },
    });

  const changeShareCodeMutation = useChangePartyShareCode(partyId, {
    onSuccess: (data) => {
      toast({ title: "Transaction Link Changed Successfully" });
      setShareCode(data?.share_code);
    },
  });

  async function handleCopy(text) {
    await writeToClipboard(text);
    setCopied(true);
    toast({
      title: "Transaction link Copied Successfully",
    });
    setTimeout(() => {
      setCopied(false);
    }, 1000);
  }

  function handleChangeTransactionLink() {
    changeShareCodeMutation.mutate(partyId);
  }

  function toggleLinkSharing(shareLink) {
    if (shareLink) {
      enableShareLinkAndGenerateShareCodeMutation.mutate(partyId);
    } else {
      const formData = new FormData();
      formData.append("share_link", shareLink);
      updatePartyMutation.mutate({ formData });
    }
  }

  const shareableLink = `https://karobar.link/${shareCode}`;

  return (
    <DialogContentBasic
      className="max-w-xl"
      title="Share Transaction Link"
      description="You can choose to create a transaction link which you can share to this party from where they can view their transactions with your business."
    >
      {isLinkSharingEnabled && (
        <div className="flex gap-1.5 mt-4 mb-6">
          <Input
            readOnly
            className="h-auto"
            intent="transparent"
            value={shareableLink}
          />

          <Button disabled={copied} onClick={() => handleCopy(shareableLink)}>
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      )}

      <DialogFooter>
        {isLinkSharingEnabled ? (
          <>
            <ButtonWithLoader
              intent="outline"
              className="text-error flex-grow"
              onClick={() => toggleLinkSharing(false)}
              disabledAndLoading={updatePartyMutation.isPending}
            >
              Turn Off Link Sharing
            </ButtonWithLoader>
            <ButtonWithLoader
              intent="outline"
              className="flex-grow"
              onClick={handleChangeTransactionLink}
              disabledAndLoading={changeShareCodeMutation.isPending}
            >
              Change Transaction Link
            </ButtonWithLoader>
          </>
        ) : (
          <ButtonWithLoader
            intent="outline"
            className="flex-grow text-primary"
            onClick={() => toggleLinkSharing(true)}
            disabledAndLoading={
              enableShareLinkAndGenerateShareCodeMutation.isPending
            }
          >
            Enable Link Sharing
          </ButtonWithLoader>
        )}
      </DialogFooter>
    </DialogContentBasic>
  );
}

export { SendReminderDropdown };
