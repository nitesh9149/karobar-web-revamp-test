import React, { useState } from "react";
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
  SMSIcon,
  SendNotificationIcon,
  ShareIcon,
  WhatsAppIcon,
} from "@/components/icons";
import {
  Dialog,
  DialogContentBasic,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { writeToClipboard } from "@/utils";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { useRouter } from "next/router";
import { useToast } from "@/hooks/use-toast";
import {
  useChangePartyShareCode,
  usePartyDetail,
  useCreateOrUpdateParty,
} from "@/query-mutations/parties";

function SendReminderDropdown() {
  const {
    dropdownOpen,
    dialogOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

  return (
    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
      <DropdownMenuTrigger className="ml-auto" asChild>
        <Button size="2" intent="outline" iconStart={SendNotificationIcon}>
          Send Reminder
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent hidden={dialogOpen}>
        <DropdownMenuItem>
          <DropdownMenuIcon>
            <SMSIcon />
          </DropdownMenuIcon>
          Send SMS
        </DropdownMenuItem>
        <DropdownMenuItem>
          <DropdownMenuIcon>
            <WhatsAppIcon />
          </DropdownMenuIcon>
          WhatsApp
        </DropdownMenuItem>
        <DropdownMenuItem>
          <DropdownMenuIcon>
            <ReminderIcon />
          </DropdownMenuIcon>
          Set Reminder
        </DropdownMenuItem>
        <Dialog onOpenChange={handleDialogItemOpenChange}>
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
          <ShareTransactionLinkDialog />
        </Dialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ShareTransactionLinkDialog() {
  const router = useRouter();
  const partyId = router.query.id;

  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const { data: partyDetail } = usePartyDetail(partyId);
  const [shareCode, setShareCode] = useState(partyDetail.share_code);

  const updatePartyMutation = useCreateOrUpdateParty({
    mode: "edit",
    onSuccess: (data) => {
      const shareLink = data.share_link;
      toast({
        title: `${shareLink ? "Enabled" : "Turn off"} Enabled Link Sharing`,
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
    const formData = new FormData();
    formData.append("share_link", shareLink);
    updatePartyMutation.mutate(formData);
  }

  // values derived from state variable
  const isLinkSharingEnabled = partyDetail.share_link;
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
            disabledAndLoading={updatePartyMutation.isPending}
          >
            Enable Link Sharing
          </ButtonWithLoader>
        )}
      </DialogFooter>
    </DialogContentBasic>
  );
}

export { SendReminderDropdown };
