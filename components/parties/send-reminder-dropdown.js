"use client";

import React, { useRef, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import {
  ReminderIcon,
  SMSIcon,
  SendNotificationIcon,
  ShareIcon,
  WhatsAppIcon,
} from "../icons";
import {
  Dialog,
  DialogContentBasic,
  DialogFooter,
  DialogTrigger,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { writeToClipboard } from "@/lib/utils";

function SendReminderDropdown() {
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
    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
      <DropdownMenuTrigger className="ml-auto" asChild>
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
  );
}

function ShareTransactionLinkDialog() {
  const [isLinkSharingEnabled, setIsLinkSharingEnabled] = useState(true);

  async function handleCopy(text) {
    await writeToClipboard(text);
  }

  return (
    <DialogContentBasic
      className="max-w-xl"
      title="Share Transaction Link"
      description="You can choose to create a transaction link which you can share to this party from where they can view their transactions with your business."
    >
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
    </DialogContentBasic>
  );
}

export { SendReminderDropdown };
