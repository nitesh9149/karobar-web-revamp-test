"use client";

import React, { useRef } from "react";
import {
  GiftIcon,
  ManagePartyIcon,
  PdfIcon,
  ReminderIcon,
  SMSIcon,
  SendNotificationIcon,
  ShareIcon,
  WhatsAppIcon,
} from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { writeToClipboard } from "@/lib/utils";
import Avatar from "@/components/parties/avatar";
import { Transactions } from "@/components/parties/transactions";

export default function PartyDetailPage({ params: { id } }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hasOpenDialog, setHasOpenDialog] = useState(false);
  const dropdownTriggerRef = useRef(null);
  const focusRef = useRef(null);

  function handleDialogItemSelect() {
    focusRef.current = dropdownTriggerRef.current;
  }

  function handleDialogItemOpenChange(open) {
    setHasOpenDialog(open);
    if (open === false) {
      setDropdownOpen(false);
    }
  }

  return (
    <section className="p-6 custom-scrollbar h-[calc(100dvh-4rem)] overflow-y-auto bg-background">
      <div className="border-b border-border pb-6">
        <div className="flex justify-between">
          <div className="flex gap-x-3">
            <Avatar alt="Profile Picture for Nisha Gautam" fallback="NG" />
            <div className="space-y-1.5">
              <HeadingLg as="h3">Nisha Gautam {id}</HeadingLg>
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
            <ManagePartyAlertModal />
          </AlertDialog>
          <Button iconStart={GiftIcon} intent="outline" size="2">
            Invite Nisha
          </Button>
          <IconButton intent="neutralOutline" label="Party Report">
            <PdfIcon />
          </IconButton>

          <div className="flex-grow" />

          <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
            <DropdownMenuTrigger asChild>
              <Button
                size="2"
                intent="outline"
                ref={dropdownTriggerRef}
                iconStart={SendNotificationIcon}
              >
                Send Reminder
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              hidden={hasOpenDialog}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                if (focusRef.current) {
                  focusRef.current.focus();
                  focusRef.current = null;
                }
              }}
            >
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
                <DialogTrigger>
                  <DropdownMenuItem
                    onSelect={(event) => {
                      event.preventDefault();
                      handleDialogItemSelect();
                    }}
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
        </div>
      </div>
      <Transactions />
    </section>
  );
}

function ManagePartyAlertModal() {
  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Cannot Delete This Party</AlertDialogTitle>
        <AlertDialogDescription>
          You can&apos;t delete this party because there are transactions linked
          to it. Please remove or settle the transactions before deleting the
          party.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button size="2" intent="outline">
            Okay, Got It
          </Button>
        </AlertDialogCancel>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}

function ShareTransactionLinkDialog() {
  const [isLinkSharingEnabled, setIsLinkSharingEnabled] = useState(true);

  async function handleCopy(text) {
    await writeToClipboard(text);
  }

  return (
    <DialogContent className="max-w-xl">
      <DialogHeader>
        <DialogTitle>Share Transaction Link</DialogTitle>
        <DialogDescription>
          You can choose to create a transaction link which you can share to
          this party from where they can view their transactions with your
          business.
        </DialogDescription>
      </DialogHeader>
      {isLinkSharingEnabled && (
        <div className="flex gap-1.5 mt-4 mb-6">
          <Input
            className="h-auto"
            readonly
            value="https://karobar.link/kfNhAJ"
          />
          <Button onClick={() => handleCopy("https://karobar.link/kfNhAJ")}>
            Copy
          </Button>
        </div>
      )}
      <DialogFooter>
        {isLinkSharingEnabled ? (
          <>
            <Button
              intent="outline"
              className="text-error flex-grow"
              onClick={() => setIsLinkSharingEnabled(false)}
            >
              Turn Off Link Sharing
            </Button>
            <Button intent="outline" className="flex-grow">
              Change Transaction Link
            </Button>
          </>
        ) : (
          <Button
            intent="outline"
            className="flex-grow text-primary"
            onClick={() => setIsLinkSharingEnabled(true)}
          >
            Enable Link Sharing
          </Button>
        )}
      </DialogFooter>
    </DialogContent>
  );
}
