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
  DialogDescription,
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
import { Card, CardBody } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";

export const SocialAccounts = ({ phoneNumber = "", account = "google" }) => {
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
      {/* add phone number dialog */}
      <Dialog open={isPhoneDialogOpen} onOpenChange={setPhoneDialogOpen}>
        <DialogContent className="p-6 w-4/5 lg:max-w-md overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Phone Number</DialogTitle>
            <DialogDescription>
              You must need to verify phone number to connect with karobar
              account.
            </DialogDescription>
          </DialogHeader>
          <AddPhoneNumber openOtpDialog={openOtpDialog} />
        </DialogContent>
      </Dialog>
      {/* otp dialog */}
      <Dialog open={isOtpDialogOpen} onOpenChange={setOtpDialogOpen}>
        <DialogContent
          showClose={false}
          className="p-6 w-4/5 lg:max-w-md overflow-y-auto"
        >
          <DialogHeader className="flex-row items-center gap-3">
            <IconButton
              intent="ghost"
              label="Back to Add Phone Number"
              onClick={() => {
                setOtpDialogOpen(false);
                setPhoneDialogOpen(true);
              }}
              className="cursor-pointer"
            >
              <ChevronLeft />
            </IconButton>
            <DialogTitle className="font-semibold text-20 text-default">
              Verify OTP
            </DialogTitle>
          </DialogHeader>
          <OtpContainer toggleOtpDialog={closeOtpDialog} />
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
    <Card>
      <span aria-hidden className="p-1.5">
        <Icon />
      </span>
      <CardBody className="flex flex-col justify-center items-start gap-1 self-stretch">
        <BodyMd weight="500" className="text-left">
          {name}
        </BodyMd>
        <BodySm className="text-12 font-medium">
          {account ? account : "Not Connected"}
        </BodySm>
      </CardBody>
      <Button
        intent={account ? "plainError" : "plain"}
        aria-description={
          account
            ? `Unlink your ${name} Account From Karobar`
            : `Link your ${name} Account with Karobar`
        }
        iconStart={account ? UnlinkIcon : LinkIcon}
        onClick={() => {
          if (account) {
            openUnlinkDailog();
          }
        }}
      >
        {account ? "Unlink" : "Connect"}
      </Button>
    </Card>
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
