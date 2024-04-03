"use client";
import React, { useCallback, useState } from "react";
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
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../../ui/alert-dialog";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/utils";
import { useSession } from "next-auth/react";
import { unlinkSocialAccount } from "@/services/user";
import { toast, useToast } from "@/hooks/use-toast";
import { useGoogleLogin } from "@react-oauth/google";
import { OS_TYPES, useOsMatch } from "@/hooks/use-os";
import { authFetch } from "@/lib/fetch";

export const SocialAccounts = () => {
  const { toast } = useToast();

  const [isUnlinking, setIsUnlinking] = useState(false);
  const { data: session, update } = useSession();
  const availableSocialLinkOptions = useSocialLinkOptions();
  const [phoneNumber, setPhoneNumber] = useState("");

  const [isUnlinkDialogOpen, setUnlinkDialogOpen] = useState(false);
  const [isPhoneDialogOpen, setPhoneDialogOpen] = useState(false);
  const [isOtpDialogOpen, setOtpDialogOpen] = useState(false);

  const openOtpDialog = () => {
    setPhoneDialogOpen(false);
    setOtpDialogOpen(true);
  };

  const closeOtpDialog = useCallback(() => {
    setOtpDialogOpen(false);
  }, []);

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
                        disabledAndLoading={isUnlinking}
                        onClick={() => handleUnLink(account.provider)}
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
              ) : account && !session?.user?.phoneNumber ? (
                <AlertDialog
                  open={isUnlinkDialogOpen}
                  onOpenChange={setUnlinkDialogOpen}
                >
                  <AlertDialogTrigger asChild>
                    <Button intent="plainError" iconStart={UnlinkIcon}>
                      UnLink
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContentBasic
                    className="max-w-[420px]"
                    title="Unable to Unlink Account"
                    description="To ensure the security of your data, you must add at least one backup account or provide a phone number before unlinking your account from Karobar."
                  >
                    <AlertDialogFooter className="gap-4 p-0">
                      <AlertDialogCancel asChild>
                        <Button size="2" intent="outline">
                          Okay, Got It
                        </Button>
                      </AlertDialogCancel>
                      <Button
                        size="2"
                        intent="primary"
                        onClick={() => setPhoneDialogOpen(true)}
                      >
                        Add Phone Number
                      </Button>
                    </AlertDialogFooter>
                  </AlertDialogContentBasic>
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
          <AddPhoneNumberForm
            updatePhoneNumber={setPhoneNumber}
            openOtpDialog={openOtpDialog}
          />
        </DialogContentBasic>
      </Dialog>
      {/* otp dialog */}
      <Dialog open={isOtpDialogOpen} onOpenChange={setOtpDialogOpen}>
        <DialogContentBasic
          showClose={false}
          title="Verify OTP"
          description={`An OTP code has been sent to ${phoneNumber}`}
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
          <OtpContainer
            phoneNumber={phoneNumber}
            toggleOtpDialog={closeOtpDialog}
          />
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

function GoogleConnectBtn() {
  const { data: session, update } = useSession();
  const [loading, setLoading] = useState(false);

  const connectGoogle = useGoogleLogin({
    onSuccess: async (credentials) => {
      try {
        setLoading(true);
        const data = await authFetch("/oauth/google/", {
          data: {
            access_token: credentials.access_token,
          },
        });

        console.log({ data, session });
        await update({
          ...session,
          user: {
            ...session.user,
            socialAccounts: session.user.socialAccounts.concat(
              data.social_accounts[0]
            ),
          },
        });

        setLoading(false);
        toast({
          title: "Account Linked Successfully",
        });
      } catch (error) {
        console.log({ error });
        setLoading(false);
        const message = error?.detail || "Something went wrong";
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
