"use client";
import React, { useState } from "react";
import { BodyMd, BodySm } from "../../ui/typography";
import { Button } from "../../ui/button";
import {
  AppleIcon,
  ChevronLeft,
  GoogleIcon,
  LinkIcon,
  UnlinkIcon,
} from "../../icons";
import { Dialog, DialogContentBasic } from "../../ui/dialog";
import { AddPhoneNumberForm } from "./add-phone-number";
import { OtpContainer } from "./otp-container";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../../ui/alert-dialog";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/utils";
import { useSession } from "next-auth/react";
import { unlinkSocialAccount } from "@/services/user";
import { toast, useToast } from "@/hooks/use-toast";
import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";
import { authAxios } from "@/lib/axios";
import { OS_TYPES, useOsMatch } from "@/hooks/use-os";

export const SocialAccounts = ({ phoneNumber = "" }) => {
  const { toast } = useToast();
  const [isUnlinking, setIsUnlinking] = useState(false);
  const { data: session, update } = useSession();
  const availableSocialLinkOptions = useSocialLinkOptions();

  const [isUnlinkDialogOpen, setUnlinkDialogOpen] = useState(false);
  const [isPhoneDialogOpen, setPhoneDialogOpen] = useState(false);
  const [isOtpDialogOpen, setOtpDialogOpen] = useState(false);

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

  async function handleUnLink(provider) {
    try {
      setIsUnlinking(true);
      const updatedSocialAccounts = session.user.socialAccounts.filter(
        (socialAccount) => socialAccount.provider !== provider
      );

      await unlinkSocialAccount({ provider });
      await update({
        ...session,
        user: { ...session.user, socialAccounts: updatedSocialAccounts },
      });

      setIsUnlinking(false);
      toast({
        title: "Unlinked Successfully",
      });
    } catch (error) {
      setIsUnlinking(false);
      console.log({ error });
      toast({
        intent: "destructiveOutline",
        title: error?.message || "Something went wrong",
      });
    }
  }

  const connectedAccounts = session?.user?.socialAccounts ?? [];

  return (
    <div className="w-full border border-soft rounded-4 bg-background overflow-hidden">
      <BodyMd weight="600" className="border-b border-soft py-4 px-6">
        Link Account
      </BodyMd>
      <div className="[&>*:last-child]:border-none">
        {availableSocialLinkOptions.map(({ icon, type }) => {
          const account = connectedAccounts.find(
            (account) => account.provider === type
          );
          return (
            <SocialItem key={type} type={type} icon={icon} account={account}>
              {account && session?.user?.phoneNumber ? (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button intent="plainError" iconStart={UnlinkIcon}>
                      UnLink
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContentBasic
                    title="Unlink Your Account"
                    description={`Are you sure you want to unlink your ${type} account from karobar`}
                  >
                    <AlertDialogFooter>
                      <Button
                        intent="outline"
                        className="text-error"
                        size="2"
                        onClick={() => {
                          handleUnLink(account.provider);
                        }}
                      >
                        Unlink Account
                      </Button>
                      <AlertDialogCancel asChild>
                        <Button intent="danger" size="2">
                          Cancel
                        </Button>
                      </AlertDialogCancel>
                    </AlertDialogFooter>
                  </AlertDialogContentBasic>
                </AlertDialog>
              ) : account ? (
                <AlertDialog
                  open={isUnlinkDialogOpen}
                  onOpenChange={setUnlinkDialogOpen}
                >
                  <AlertDialogTrigger asChild>
                    <Button intent="plainError" iconStart={UnlinkIcon}>
                      UnLink
                    </Button>
                  </AlertDialogTrigger>
                  <AddNumberDialogContent
                    openPhoneDialog={openPhoneDialog}
                    phoneNumber={phoneNumber}
                  />
                </AlertDialog>
              ) : type === "google" ? (
                <GoogleConnectBtn />
              ) : type === "apple" ? (
                <AppleConnectBtn />
              ) : null}
            </SocialItem>
          );
        })}
      </div>

      {/* add phone number dialog */}

      <Dialog open={isPhoneDialogOpen} onOpenChange={setPhoneDialogOpen}>
        <DialogContentBasic
          title="Add Phone Number"
          description="You must need to verify phone number to connect with karobar account."
          className="max-w-[500px]"
        >
          <AddPhoneNumberForm openOtpDialog={openOtpDialog} />
        </DialogContentBasic>
      </Dialog>

      {/* otp dialog */}
      <Dialog open={isOtpDialogOpen} onOpenChange={setOtpDialogOpen}>
        <DialogContentBasic
          showClose={false}
          title="Verify OTP"
          description="An OTP code has been sent to +977 9803237322"
          leadingNode={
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
          }
          className="p-6 w-4/5 lg:max-w-md overflow-y-auto"
        >
          <OtpContainer toggleOtpDialog={closeOtpDialog} />
        </DialogContentBasic>
      </Dialog>
    </div>
  );
};

const SocialItem = ({ type, account, icon: Icon, children, className }) => {
  return (
    <div
      className={cn(
        "flex p-4 gap-3 items-center border-b border-soft justify-between px-6 rounded-none bg-background",
        className
      )}
    >
      <span aria-hidden className="p-1.5">
        <Icon />
      </span>
      <div className="flex grow flex-col justify-center items-start gap-1 self-stretch">
        <BodyMd weight="500" className>
          {type}
        </BodyMd>
        <BodySm>{account ? account.email : "Not Connected"}</BodySm>
      </div>
      {children}
    </div>
  );
};

const AddNumberDialogContent = ({ openPhoneDialog, phoneNumber }) => {
  return (
    <AlertDialogContentBasic
      className="max-w-[420px]"
      title={phoneNumber ? "Unlink your Account" : "Unable to Unlink Account"}
      description={
        phoneNumber
          ? "Are you sure you want to unlink your google account from Karobar?"
          : "To ensure the security of your data, you must add at least one backup account or provide a phone number before unlinking your account from Karobar."
      }
    >
      <AlertDialogFooter className="gap-4 p-0">
        {phoneNumber ? (
          <>
            <Button size="2" intent="outline">
              Unlink Account
            </Button>
            <AlertDialogCancel asChild>
              <Button size="2" intent="danger">
                Cancel
              </Button>
            </AlertDialogCancel>
          </>
        ) : (
          <>
            <AlertDialogCancel asChild>
              <Button size="2" intent="outline">
                Okay, Got It
              </Button>
            </AlertDialogCancel>
            <Button size="2" intent="primary" onClick={openPhoneDialog}>
              Add Phone Number
            </Button>
          </>
        )}
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
};

function GoogleConnectBtn() {
  const { session, update } = useSession();
  const [loading, setLoading] = useState(false);

  const connectGoogle = useGoogleLogin({
    onSuccess: async (credentials) => {
      try {
        setLoading(true);
        const { data } = await authAxios.post(
          process.env.NEXT_PUBLIC_API_URL + "/oauth/google/",
          {
            access_token: credentials.access_token,
          }
        );
        await update({
          ...session,
          user: {
            ...user,
            socialAccounts: user.socialAccounts.concat(data.social_accounts[0]),
          },
        });
        setLoading(false);
      } catch (error) {
        setLoading(false);
        const message = error?.response?.data?.detail || "Something went wrong";
        toast({
          intent: "destructiveOutline",
          title: message,
        });
      }
    },
  });

  return (
    <Button
      intent="plain"
      iconStart={LinkIcon}
      className="!bg-transparent"
      disabledAndLoading={loading}
      onClick={() => connectGoogle()}
    >
      Connect
    </Button>
  );
}

function AppleConnectBtn() {
  return (
    <Button intent="plain" iconStart={LinkIcon}>
      Connect
    </Button>
  );
}

function useSocialLinkOptions() {
  const isMacOS = useOsMatch({ initialValue: false, os: OS_TYPES.MAC });
  const socialLinkOptions = [
    { type: "google", icon: GoogleIcon },
    { type: "apple", icon: AppleIcon },
  ];

  return isMacOS
    ? socialLinkOptions
    : socialLinkOptions.filter(({ type }) => type !== "apple");
}
