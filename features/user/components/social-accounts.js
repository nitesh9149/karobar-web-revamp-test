import React, { Fragment, useRef, useState } from "react";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  AppleIcon,
  GoogleIcon,
  LinkIcon,
  UnlinkIcon,
} from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/utils";
import { toast, useToast } from "@/hooks/use-toast";
import { useGoogleLogin } from "@react-oauth/google";
import { OS_TYPES, useOsMatch } from "@/hooks/use-os";
import { PhoneNumberVerificationDialog } from "@/components/phone-number-verification-dialog";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { useLoginViaGoogle } from "@/features/authentication/queries-mutations";
import { useUnlinkSocialAccount } from "../queries-mutations";

export const SocialAccounts = () => {
  const user = useUserStore((state) => state.user);
  const availableSocialLinkOptions = useSocialLinkOptions();
  const connectedAccounts = user?.socialAccounts || [];

  return (
    <div className="w-full border border-soft rounded-4 bg-background overflow-hidden">
      <BodyMd className="font-semibold border-b border-soft py-4 px-6">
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
  const user = useUserStore((state) => state.user);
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

  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    }))
  );

  const unlinkSocialAccountMutation = useUnlinkSocialAccount({
    onSuccess() {
      const unlinkedSocialAccount = user.socialAccounts.find(
        (socialAccount) => socialAccount.provider === type
      );

      const updatedSocialAccounts = user.socialAccounts.filter(
        (socialAccount) => socialAccount.provider !== type
      );

      updateUserInfo({
        email: user.email === unlinkedSocialAccount.email ? "" : user.email,
        socialAccounts: updatedSocialAccounts,
      });

      toast({
        title: "Unlinked Successfully",
      });
    },
    onError(error) {
      toast({
        intent: "destructiveOutline",
        title:
          error?.response?.data?.detail ||
          error?.response?.data?.message ||
          "Something went wrong",
      });
    },
  });

  function handleUnLink() {
    unlinkSocialAccountMutation.mutate({
      provider: type,
    });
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
            size="2"
            intent="outline"
            className="text-error"
            onClick={() => handleUnLink()}
            disabledAndLoading={unlinkSocialAccountMutation.isPending}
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
        <BodyMd className="capitalize font-medium">{type}</BodyMd>
        <BodySm>{account ? account.email : "Not Connected"}</BodySm>
      </div>
      {children}
    </li>
  );
};

function GoogleConnectBtn() {
  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    }))
  );

  const loginViaGoogleMutation = useLoginViaGoogle({
    onSuccess(data) {
      const socialAccount = data.social_accounts[0];

      updateUserInfo({
        email: user.email || socialAccount.email,
        socialAccounts: user.socialAccounts.concat(socialAccount),
      });

      toast({
        title: "Account Linked Successfully",
      });
    },

    onError(error) {
      const message = error?.response?.data?.detail || "Something went wrong";
      toast({
        intent: "destructiveOutline",
        title: message,
      });
    },
  });

  const connectGoogle = useGoogleLogin({
    onSuccess: async (credentials) => {
      loginViaGoogleMutation.mutate({
        access_token: credentials.access_token,
      });
    },
  });

  return (
    <ButtonWithLoader
      intent="plain"
      iconStart={LinkIcon}
      className="!bg-transparent"
      onClick={() => connectGoogle()}
      disabledAndLoading={loginViaGoogleMutation.isPending}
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
