"use client";
import React, { useState } from "react";
import { BodyMd, BodySm } from "../../ui/typography";
import { Button } from "../../ui/button";
import {
  AppleIcon,
  ChevronLeft,
  FacebookIcon,
  GoogleIcon,
  LinkIcon,
  UnlinkIcon,
} from "../../icons";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { AddPhoneNumber } from "./add-phone-number";
import { OtpContainer } from "./otp-container";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../ui/alert-dialog";

export const SocialAccounts = ({ phoneNumber = "" }) => {
  const [isUnlinkDialogOpen, setUnlinkDialogOpen] = useState(false);
  const [isPhoneDialogOpen, setPhoneDialogOpen] = useState(false);
  const [isOtpDialogOpen, setOtpDialogOpen] = useState(false);

  const openUnlinkDailog = () => {
    setUnlinkDialogOpen(true);
  };

  const openPhoneDialog = () => {
    setUnlinkDialogOpen(false);
    setPhoneDialogOpen(true);
  };

  const openOtpDialog = () => {
    setPhoneDialogOpen(false);
    setOtpDialogOpen(true);
  };

  const closeOtpDialog = () => {
    setOtpDialogOpen(false);
  };

  return (
    <div className="w-full space-y-4">
      <BodyMd weight="600">Link Account</BodyMd>
      <SocialItem
        name="Google"
        account="abc@gmail.com"
        icon={GoogleIcon}
        openUnlinkDailog={openUnlinkDailog}
      />
      <SocialItem name="Facebook" account="" icon={FacebookIcon} />
      <SocialItem name="Apple" account="" icon={AppleIcon} />
      <Dialog open={isPhoneDialogOpen} onOpenChange={setPhoneDialogOpen}>
        <DialogContent className="p-0 w-4/5 lg:w-full lg:max-w-md overflow-y-auto">
          <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
            <DialogTitle>Add Phone Number</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <AddPhoneNumber openOtpDialog={openOtpDialog} />
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={isOtpDialogOpen} onOpenChange={setOtpDialogOpen}>
        <DialogContent
          showClose={false}
          className="p-0 w-4/5 lg:w-full lg:max-w-md overflow-y-auto"
        >
          <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
            <DialogTitle className="flex items-center gap-3">
              <span
                onClick={() => {
                  setOtpDialogOpen(false);
                  setPhoneDialogOpen(true);
                }}
                className="cursor-pointer"
              >
                <ChevronLeft />
              </span>
              Verify OTP
            </DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <OtpContainer toggleOtpDialog={closeOtpDialog} />
          </div>
        </DialogContent>
      </Dialog>
      <AlertDialog open={isUnlinkDialogOpen} onOpenChange={setUnlinkDialogOpen}>
        {phoneNumber ? (
          <UnlinkDialogContent />
        ) : (
          <AddNumberDialogContent openPhoneDialog={openPhoneDialog} />
        )}
      </AlertDialog>
    </div>
  );
};

const SocialItem = ({ name, account, icon: Icon, openUnlinkDailog }) => {
  return (
    <div className="w-full p-4 flex gap-3 self-stretch bg-background rounded-4 border border-soft">
      <span
        className="size-[30px] self-center flex items-center justify-center"
        aria-hidden
      >
        <Icon />
      </span>
      <div className="flex flex-col justify-center items-start gap-1 self-stretch">
        <BodyMd weight="500" className="text-left">
          {name}
        </BodyMd>
        <BodySm className="text-12 font-medium">
          {account ? account : "Not Connected"}
        </BodySm>
      </div>
      <Button
        className="ml-auto"
        intent={account ? "plainError" : "plain"}
        iconStart={account ? UnlinkIcon : LinkIcon}
        onClick={() => {
          if (account) {
            openUnlinkDailog();
          }
        }}
      >
        {account ? "Unlink" : "Connect"}
      </Button>
    </div>
  );
};

const AddNumberDialogContent = ({ openPhoneDialog }) => {
  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Unable to Unlink Account</AlertDialogTitle>
        <AlertDialogDescription>
          To ensure the security of your data, you must add at least one backup
          account or provide a phone number before unlinking your account from
          Karobar.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter className="gap-4">
        <AlertDialogCancel asChild>
          <Button size="2" intent="outline">
            Okay, Got It
          </Button>
        </AlertDialogCancel>
        <Button size="2" intent="primary" onClick={openPhoneDialog}>
          Add Phone Number
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
};

const UnlinkDialogContent = () => {
  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Unlink your Account</AlertDialogTitle>
        <AlertDialogDescription>
          Are you sure you want to unlink your google account from Karobar?
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <Button size="2" intent="outline">
          Unlink Account
        </Button>
        <AlertDialogCancel asChild>
          <Button size="2" intent="danger">
            Cancel
          </Button>
        </AlertDialogCancel>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
};
