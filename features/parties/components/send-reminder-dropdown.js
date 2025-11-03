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
  CopyIcon,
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
import { writeTextToClipboard } from "@/utils";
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
import { getPartyStatus } from "../utils";
import { AddEditReminderForm } from "@/features/reminders/components/add-edit-reminder-form";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

function SendReminderDropdown({
  shareCode,
  partyName,
  partyPhoneNumber,
  partyBalance = 0,
  isLinkSharingEnabled,
}) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);

  const business = useBusinessStore(
    useShallow((state) => ({
      name: state.business.name,
      address: state.business.address,
    })),
  );

  const dateFormatter = useDateFormatter();
  const currencyFormatter = useCurrencyPositionFormatter();
  const [shareTransactionLinkDialogOpen, setShareTransactionLinkDialogOpen] =
    useState(false);

  const businessName = encodeURIComponent(business.name);
  const businessAddress = business.address
    ? encodeURIComponent(business.address)
    : "";
  const balanceType = getPartyStatus(partyBalance);
  const currentDate = dateFormatter(Date.now());
  const formattedBalance = currencyFormatter(Math.abs(partyBalance));

  let composedMessage;
  let reminderTitle;

  const encodedPartyName = encodeURIComponent(partyName);

  if (balanceType === PARTY_STATUS.settled) {
    composedMessage = t("partyBalanceSettledWhatsAppMessage", {
      businessName,
      businessAddress,
      date: currentDate,
      partyName: encodedPartyName,
    });

    reminderTitle = "";
  } else if (balanceType === PARTY_STATUS.receive) {
    reminderTitle = `Collect ${formattedBalance} from ${partyName}`;
    composedMessage = t("partyBalanceReceiveWhatsAppMessage", {
      businessName,
      businessAddress,
      date: currentDate,
      balance: formattedBalance,
      partyName: encodedPartyName,
    });
  } else if (balanceType === PARTY_STATUS.give) {
    reminderTitle = `Pay ${formattedBalance} to ${partyName}`;
    composedMessage = t("partyBalanceGiveWhatsAppMessage", {
      businessName,
      businessAddress,
      date: currentDate,
      balance: formattedBalance,
      partyName: encodedPartyName,
    });
  }

  const decodedMessage = decodeURIComponent(composedMessage);

  async function handleCopyMessage(message) {
    await writeTextToClipboard(message);
    toast({ title: t("reminderMesssageCopied") });
  }

  return (
    <Fragment>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger className="ml-auto" asChild>
          <Button size="2" intent="outline" iconStart={SendNotificationIcon}>
            {t("sendReminder")}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          hidden={reminderDialogOpen || shareTransactionLinkDialogOpen}
        >
          <DropdownMenuItem onSelect={() => handleCopyMessage(decodedMessage)}>
            <DropdownMenuIcon>
              <CopyIcon />
            </DropdownMenuIcon>
            {t("copyMessage")}
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => {
              mixpanel.trackViewPartyAction({
                sendReminderUsingWhatsApp: true,
              });

              if (!partyPhoneNumber) {
                toast({
                  intent: "destructiveOutline",
                  title: t("addPartyPhoneNoToSendWhatsAppMssg"),
                });
                return;
              }

              // open in new tab
              window.open(
                `https://web.whatsapp.com/send/?phone=${partyPhoneNumber}&text=${composedMessage}`,
                "_blank",
              );
            }}
          >
            <DropdownMenuIcon>
              <WhatsAppIcon />
            </DropdownMenuIcon>
            {t("whatsapp")}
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
                  mixpanel.trackViewPartyAction({ setReminder: true });
                }}
              >
                <DropdownMenuIcon>
                  <ReminderIcon />
                </DropdownMenuIcon>
                {t("setReminder")}
              </DropdownMenuItem>
            </DialogTrigger>

            <DialogContentBordered
              className="max-w-[600px]"
              title="addNewReminder"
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
                className="text-primary font-medium"
                onSelect={(e) => {
                  e.preventDefault();
                  mixpanel.trackViewPartyAction({ shareTransactionLink: true });
                }}
              >
                <DropdownMenuIcon className="text-icon-primary">
                  <ShareIcon />
                </DropdownMenuIcon>
                {t("shareTransactionLink")}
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
  const { t } = useTranslation();

  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [shareCode, setShareCode] = useState(partyShareCode);

  const updatePartyMutation = useCreateOrUpdateParty({
    editMode: true,
    onSuccess() {
      toast({ title: t("turnedOffLinkSharing") });
    },
  });

  const enableShareLinkAndGenerateShareCodeMutation =
    useEnableShareLinkAndGenerateShareCode(partyId, {
      onSuccess(data) {
        setShareCode(data.share_code);
        toast({ title: t("enabledLinkSharing") });
      },
    });

  const changeShareCodeMutation = useChangePartyShareCode(partyId, {
    onSuccess: (data) => {
      toast({ title: t("transactionLinkChanged") });
      setShareCode(data?.share_code);
    },
  });

  async function handleCopy(text) {
    await writeTextToClipboard(text);
    setCopied(true);
    toast({ title: t("transactionLinkCopied") });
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

  const shareableLink = `${process.env.NEXT_PUBLIC_KAROBAR_LINK_URL}/${shareCode}`;
  return (
    <DialogContentBasic
      className="max-w-xl"
      title="shareTransactionLink"
      description="createTransactionLinkForParty"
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
            {t(copied ? "copied" : "copy")}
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
              {t("turnOffLinkSharing")}
            </ButtonWithLoader>
            <ButtonWithLoader
              intent="outline"
              className="flex-grow"
              onClick={handleChangeTransactionLink}
              disabledAndLoading={changeShareCodeMutation.isPending}
            >
              {t("changeTransactionLink")}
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
            {t("enableLinkSharing")}
          </ButtonWithLoader>
        )}
      </DialogFooter>
    </DialogContentBasic>
  );
}

export { SendReminderDropdown };
