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
import { useToast } from "@/hooks/use-toast";
import { useGoogleLogin } from "@react-oauth/google";
import { PhoneNumberVerificationDialog } from "@/components/phone-number-verification-dialog";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import {
  useLoginViaApple,
  useLoginViaGoogle,
} from "@/features/authentication/queries-mutations";
import { useUnlinkSocialAccount } from "../queries-mutations";
import { useTranslation } from "next-i18next";
import { region } from "@/config/region";
import { useOs } from "@/hooks/use-os";
import AppleSignInButton from "react-apple-signin-auth";

export const SocialAccounts = () => {
  const { t } = useTranslation();
  const user = useUserStore((state) => state.user);
  const availableSocialLinkOptions = useSocialLinkOptions();
  const connectedAccounts = user?.socialAccounts || [];

  return (
    <div className="w-full border border-soft rounded-4 bg-background overflow-hidden">
      <BodyMd className="font-semibold border-b border-soft py-4 px-6">
        {t("linkAccount")}
      </BodyMd>

      <ul className="[&>*:last-child]:border-none">
        {availableSocialLinkOptions.map(({ icon, type }) => {
          const account = connectedAccounts.find(
            (account) => account.provider?.toLowerCase() === type,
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
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { t } = useTranslation();
  const [isUnlinkDialogOpen, setUnlinkDialogOpen] = useState(false);
  const [isPhoneDialogOpen, setPhoneDialogOpen] = useState(false);

  return (
    <Fragment>
      <AlertDialog open={isUnlinkDialogOpen} onOpenChange={setUnlinkDialogOpen}>
        <AlertDialogTrigger asChild>
          <Button ref={triggerRef} intent="plainError" iconStart={UnlinkIcon}>
            {t("unlink")}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContentBasic
          className="max-w-[420px]"
          title={t("unableToLinkAccount")}
          description={t("atLeastOneAccountToEnsureSecurityAppFill", {
            app: region.appName,
          })}
        >
          <AlertDialogFooter className="gap-4 p-0">
            <AlertDialogCancel asChild>
              <Button size="2" intent="outline">
                {t("okayGotIt")}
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
              {t("addPhoneNumber")}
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
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    })),
  );

  const unlinkSocialAccountMutation = useUnlinkSocialAccount({
    onSuccess() {
      const unlinkedSocialAccount = user.socialAccounts.find(
        (socialAccount) => socialAccount.provider === type,
      );

      const updatedSocialAccounts = user.socialAccounts.filter(
        (socialAccount) => socialAccount.provider !== type,
      );

      updateUserInfo({
        email: user.email === unlinkedSocialAccount?.email ? "" : user.email,
        socialAccounts: updatedSocialAccounts,
      });

      setOpen(false);
      toast({
        title: t("unlinkedSuccessfully"),
      });
    },
    onError(error) {
      const detail = error?.response?.data?.detail;
      const message =
        (typeof detail === "string" && detail) ||
        detail?.provider?.[0] ||
        error?.response?.data?.message ||
        t("somethingWentWrong");
      toast({
        intent: "destructiveOutline",
        title: message,
      });
    },
  });

  function handleUnLink() {
    unlinkSocialAccountMutation.mutate({ provider: type } as never);
  }
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button intent="plainError" iconStart={UnlinkIcon}>
          {t("unlink")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        title={t("unlinkYourAccount")}
        description={t("unlinkAccountConfirmFill", {
          type,
          app: region.appName,
        })}
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            size="2"
            intent="outline"
            className="text-error"
            onClick={handleUnLink}
            disabledAndLoading={unlinkSocialAccountMutation.isPending}
          >
            {t("unlinkAccount")}
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button intent="danger" size="2">
              {t("cancel")}
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

const SocialItem = ({
  type,
  account,
  icon: Icon,
  children,
  className = "",
}) => {
  const { t } = useTranslation();
  return (
    <li
      className={cn(
        "flex p-4 gap-3 items-center border-b border-soft justify-between px-6 rounded-none bg-background",
        className,
      )}
    >
      <span aria-hidden className="p-1.5">
        <Icon />
      </span>
      <div className="flex grow flex-col justify-center items-start gap-1 self-stretch">
        <BodyMd className="capitalize font-medium">{type}</BodyMd>
        <BodySm>{account ? account.email : t("notConnected")}</BodySm>
      </div>
      {children}
    </li>
  );
};

function GoogleConnectBtn() {
  const { t } = useTranslation();
  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    })),
  );

  const { toast } = useToast();
  const loginViaGoogleMutation = useLoginViaGoogle({
    onSuccess(data) {
      const socialAccount = data.social_accounts?.[0];
      if (!socialAccount) return;

      updateUserInfo({
        email: user.email || socialAccount.email,
        socialAccounts: user.socialAccounts.concat(socialAccount),
      });

      toast({ title: t("accountLinkedSuccessfully") });
    },

    onError(error) {
      const message = error?.response?.data?.detail || t("somethingWentWrong");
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
      {t("connect")}
    </ButtonWithLoader>
  );
}

function AppleConnectBtn() {
  const { t } = useTranslation();
  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    })),
  );

  const { toast } = useToast();
  const loginViaAppleMutation = useLoginViaApple({
    onSuccess(data) {
      const socialAccount = data.social_accounts?.[0];
      if (!socialAccount) return;

      updateUserInfo({
        email: user.email || socialAccount.email,
        socialAccounts: user.socialAccounts.concat(socialAccount),
      });

      toast({ title: t("accountLinkedSuccessfully") });
    },

    onError(error) {
      const message =
        error?.response?.data?.detail?.email?.[0] ||
        error?.response?.data?.detail ||
        t("somethingWentWrong");
      toast({
        intent: "destructiveOutline",
        title: message,
      });
    },
  });

  return (
    <AppleSignInButton
      authOptions={{
        usePopup: true,
        clientId: process.env.NEXT_PUBLIC_APPLE_CLIENT_ID as string,
        redirectURI: `${typeof window !== "undefined" ? window.origin : ""}/`,
        scope: "name email",
      }}
      uiType="light"
      noDefaultStyle
      onSuccess={(data) => {
        const accessToken = data?.authorization?.id_token;
        loginViaAppleMutation.mutate({
          access_token: accessToken,
        } as never);
      }}
      onError={(error) => {
        if (error?.error === "popup_closed_by_user") return;
        toast({
          intent: "destructiveOutline",
          title: error?.error ?? t("somethingWentWrong"),
        });
      }}
      render={({ onClick }) => (
        <ButtonWithLoader
          intent="plain"
          iconStart={LinkIcon}
          className="!bg-transparent"
          onClick={onClick}
          disabledAndLoading={loginViaAppleMutation.isPending}
        >
          {t("connect")}
        </ButtonWithLoader>
      )}
    />
  );
}

function useSocialLinkOptions() {
  const os = useOs();

  const socialLinkOptions = [
    { type: "google", icon: GoogleIcon },
    { type: "apple", icon: AppleIcon },
  ];

  // return socialLinkOptions;
  return ["macos", "ios"].includes(os)
    ? socialLinkOptions
    : socialLinkOptions.filter(({ type }) => type !== "apple");
}
