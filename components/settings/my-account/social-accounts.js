"use client";

import React, { Fragment, useRef, useState } from "react";
import { BodyMd, BodySm } from "../../ui/typography";
import { Button, ButtonWithLoader } from "../../ui/button";
import { AppleIcon, GoogleIcon, LinkIcon, UnlinkIcon } from "../../icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../../ui/alert-dialog";
import { cn } from "@/utils";
import { unlinkSocialAccount } from "@/services/user";
import { toast, useToast } from "@/hooks/use-toast";
import { useGoogleLogin } from "@react-oauth/google";
import { OS_TYPES, useOsMatch } from "@/hooks/use-os";
import { PhoneNumberVerificationDialog } from "@/components/phone-number-verification-dialog";
import { useAuth } from "@/context/auth";
import { authAxios } from "@/lib/axios";

export const SocialAccounts = () => {
  const { user } = useAuth();
  const availableSocialLinkOptions = useSocialLinkOptions();
  const connectedAccounts = user?.socialAccounts || [];

  return (
    <div className="w-full border border-soft rounded-4 bg-background overflow-hidden">
      <BodyMd weight="600" className="border-b border-soft py-4 px-6">
        Link Account
      </BodyMd>
      <ul className="[&>*:last-child]:border-none">
        {availableSocialLinkOptions.map(({ icon, type }) => {
          const account = connectedAccounts.find(
            (account) => account.provider === type
          );
          return (
            <SocialItem key={type} type={type} icon={icon} account={account}>
              <SocialAccountStatus type={type} account={account} />
            </SocialItem>
          );
        })}
      </ul>
    </div>
  );
};

function SocialAccountStatus({ type, account }) {
  const { user } = useAuth();
  return (
    <Fragment>
      {account && user.phoneNumber ? (
        <UnlinkSocialAccountAlertDialog type={type} />
      ) : account && !user.phoneNumber ? (
        <UnableToUnLinkSocialAccountAlertDialog />
      ) : type === "google" ? (
        <GoogleConnectBtn />
      ) : type === "apple" ? (
        <AppleConnectBtn />
      ) : null}
    </Fragment>
  );
}

function UnableToUnLinkSocialAccountAlertDialog() {
  const triggerRef = useRef();
  const [isUnlinkDialogOpen, setUnlinkDialogOpen] = useState(false);
  const [isPhoneDialogOpen, setPhoneDialogOpen] = useState(false);

  return (
    <Fragment>
      <AlertDialog open={isUnlinkDialogOpen} onOpenChange={setUnlinkDialogOpen}>
        <AlertDialogTrigger asChild>
          <Button ref={triggerRef} intent="plainError" iconStart={UnlinkIcon}>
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
              onClick={() => {
                setUnlinkDialogOpen(false);
                setPhoneDialogOpen(true);
              }}
            >
              Add Phone Number
            </Button>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>

      <PhoneNumberVerificationDialog
        triggerRef={triggerRef}
        isPhoneDialogOpen={isPhoneDialogOpen}
        setPhoneDialogOpen={setPhoneDialogOpen}
      />
    </Fragment>
  );
}

function UnlinkSocialAccountAlertDialog({ type }) {
  const { toast } = useToast();
  const { user, setUserInfo } = useAuth();
  const [isUnlinking, setIsUnlinking] = useState(false);

  async function handleUnLink() {
    try {
      setIsUnlinking(true);
      const updatedSocialAccounts = user.socialAccounts.filter(
        (socialAccount) => socialAccount.provider !== type
      );

      await unlinkSocialAccount({
        provider: type,
      });

      setUserInfo({
        ...user,
        socialAccounts: updatedSocialAccounts,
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
        title:
          error?.response?.data?.detail ||
          error?.response?.data?.message ||
          "Something went wrong",
      });
    }
  }

  return (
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
          <ButtonWithLoader
            intent="outline"
            className="text-error"
            size="2"
            disabledAndLoading={isUnlinking}
            onClick={() => handleUnLink()}
          >
            Unlink Account
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button intent="danger" size="2">
              Cancel
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

const SocialItem = ({ type, account, icon: Icon, children, className }) => {
  return (
    <li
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
    </li>
  );
};

function GoogleConnectBtn() {
  const { user, setUserInfo } = useAuth();
  const [loading, setLoading] = useState(false);

  const connectGoogle = useGoogleLogin({
    onSuccess: async (credentials) => {
      try {
        setLoading(true);
        const { data } = await authAxios.post("/oauth/google/", {
          access_token: credentials.access_token,
        });

        setUserInfo({
          ...user,
          socialAccounts: user.socialAccounts.concat(data.social_accounts[0]),
        });
        setLoading(false);
        toast({
          title: "Account Linked Successfully",
        });
      } catch (error) {
        console.log({ error });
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
    <ButtonWithLoader
      intent="plain"
      iconStart={LinkIcon}
      className="!bg-transparent"
      disabledAndLoading={loading}
      onClick={() => connectGoogle()}
    >
      Connect
    </ButtonWithLoader>
  );
}

function AppleConnectBtn() {
  return (
    <Button intent="plain" iconStart={LinkIcon}>
      Connect
    </Button>
  );
}

// hooks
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
