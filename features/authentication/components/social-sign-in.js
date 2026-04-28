import mixpanel from "@/lib/mixpanel";
import AppleLogin from "react-apple-login";
import { ButtonWithLoader } from "@/components/ui/button";
import { useGoogleLogin } from "@react-oauth/google";
import { Fragment } from "react";
import { useToast } from "@/hooks/use-toast";
import { useOs } from "@/hooks/use-os";
import { RedirectLoader } from "@/components/redirect-loader";
import { useRouter } from "next/router";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";
import { useUserStore } from "@/stores/user";
import { useLoginViaApple, useLoginViaGoogle } from "../queries-mutations";
import { useEncryptData } from "@/features/user/queries-mutations";
import AppleSignInButton from "react-apple-signin-auth";
import { useTranslation } from "next-i18next";

function LoginViaGoogle() {
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  const unlockAppMutation = useEncryptData();
  const updateUserInfo = useUserStore((state) => state.updateUserInfo);

  const {
    mutate: loginViaGoogle,
    isSuccess,
    isPending,
  } = useLoginViaGoogle({
    onSuccess: (data) => {
      mixpanel.identify(data.idx, {
        name: data.full_name,
        email: data.email,
        phoneNumber: data.phone_number,
      });

      unlockAppMutation.mutate(
        {
          unlocked: true,
        },
        {
          onSuccess() {
            const invitationCode = router.query.invitationCode;

            if (invitationCode) {
              router.replace(`/invitation/${invitationCode}`);
            } else if (data.businesses.length) {
              if (data.businesses.length === 1) {
                Cookies.set(BUSINESS_IDX, data.businesses[0].business.idx, {
                  expires: 30,
                });
                router.replace("/");
              } else {
                router.replace("/choose-account");
              }
            } else {
              router.replace("/account-setup");
            }
            updateUserInfo(data);
          },
        },
      );
    },

    onError(error) {
      toast({
        intent: "destructiveOutline",
        title:
          error?.response?.data?.detail?.email?.[0] ??
          error?.response?.data?.detail ??
          error.message ??
          t("somethingWentWrong"),
      });
    },
  });

  const login = useGoogleLogin({
    onSuccess: (credentials) => {
      loginViaGoogle({
        access_token: credentials.access_token,
      });
    },
    onError: (error) => {
      if (error?.error === "popup_closed_by_user") return;
      toast({
        intent: "destructiveOutline",
        title:
          error?.error_description ?? error?.error ?? t("somethingWentWrong"),
      });
    },
  });

  return (
    <Fragment>
      {isSuccess && <RedirectLoader />}
      <ButtonWithLoader
        intent="neutralAccent"
        iconStart={GoogleIcon}
        onClick={() => {
          login();
          mixpanel.trackLogin("google");
        }}
        disabledAndLoading={isPending || unlockAppMutation.isPending}
      >
        {t("continueWithGoogle")}
      </ButtonWithLoader>
    </Fragment>
  );
}

function LoginViaApple() {
  const os = useOs();
  const isAppleDevice = os === "macos" || os === "ios";

  const { toast } = useToast();
  const { t } = useTranslation();
  const router = useRouter();
  const unlockAppMutation = useEncryptData();
  const updateUserInfo = useUserStore((state) => state.updateUserInfo);

  const {
    mutate: loginViaApple,
    isSuccess,
    isPending,
  } = useLoginViaApple({
    onSuccess: (data) => {
      unlockAppMutation.mutate(
        {
          unlocked: true,
        },
        {
          onSuccess() {
            updateUserInfo(data);
            if (data.businesses.length) {
              if (data.businesses.length === 1) {
                Cookies.set(BUSINESS_IDX, data.businesses[0].business.idx, {
                  expires: 30,
                });
                router.push("/");
              } else {
                router.push("/choose-account");
              }
            } else {
              router.push("/account-setup");
            }
          },
        },
      );
    },

    onError(error) {
      toast({
        intent: "destructiveOutline",
        title:
          error?.response?.data?.detail?.email?.[0] ??
          error?.response?.data?.detail ??
          error.message ??
          t("somethingWentWrong"),
      });
    },
  });

  return isAppleDevice ? (
    <Fragment>
      {isSuccess && <RedirectLoader />}

      {/* <AppleLogin
        usePopup
        scope="name email"
        clientId={process.env.NEXT_PUBLIC_APPLE_CLIENT_ID}
        redirectURI={`${typeof window !== 'undefined' ? window.origin : ''}/`}
        callback={(data) => {
          const accessToken = data?.authorization?.id_token;
          loginViaApple({
            access_token: accessToken,
          });
        }}
        render={({ onClick }) => {
          return (
            <ButtonWithLoader
              disabledAndLoading={isPending || unlockAppMutation.isPending}
              onClick={onClick}
              iconStart={AppleIcon}
              intent="neutralAccent"
            >
              Continue with Apple
            </ButtonWithLoader>
          );
        }}
      /> */}

      <AppleSignInButton
        authOptions={{
          usePopup: true,
          clientId: process.env.NEXT_PUBLIC_APPLE_CLIENT_ID,
          redirectURI: `${typeof window !== "undefined" ? window.origin : ""}/`,
          scope: "name email",
        }}
        uiType="light"
        noDefaultStyle
        onSuccess={(data) => {
          const accessToken = data?.authorization?.id_token;
          loginViaApple({
            access_token: accessToken,
          });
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
            disabledAndLoading={isPending || unlockAppMutation.isPending}
            onClick={onClick}
            iconStart={AppleIcon}
            intent="neutralAccent"
          >
            Continue with Apple
          </ButtonWithLoader>
        )}
      />
    </Fragment>
  ) : null;
}

export { LoginViaApple, LoginViaGoogle };

// Social Sign-In Icons
function AppleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill="none"
      viewBox="0 0 24 24"
      className="text-icon-active"
    >
      <path
        fill="currentColor"
        d="M21.28 18.424c-.347.803-.759 1.543-1.236 2.223-.65.927-1.183 1.569-1.593 1.925-.636.585-1.317.885-2.047.902-.524 0-1.156-.15-1.891-.452-.738-.3-1.416-.45-2.036-.45-.65 0-1.348.15-2.094.45-.747.303-1.348.46-1.808.476-.7.03-1.398-.278-2.094-.926-.444-.387-1-1.052-1.666-1.993-.714-1.005-1.302-2.17-1.762-3.5-.493-1.435-.74-2.825-.74-4.17 0-1.542.333-2.871 1-3.985a5.867 5.867 0 012.095-2.12 5.635 5.635 0 012.832-.798c.556 0 1.285.172 2.19.51.904.339 1.484.51 1.738.51.19 0 .835-.2 1.927-.601 1.033-.372 1.904-.526 2.618-.465 1.935.156 3.39.919 4.356 2.293-1.73 1.049-2.587 2.517-2.57 4.401.016 1.468.548 2.69 1.595 3.659.474.45 1.003.798 1.593 1.045-.128.37-.263.725-.406 1.066zM16.844.96c0 1.15-.42 2.224-1.258 3.218-1.011 1.182-2.234 1.865-3.56 1.757A3.58 3.58 0 0112 5.5c0-1.105.48-2.287 1.334-3.253.426-.489.968-.896 1.626-1.22.656-.32 1.276-.497 1.86-.527.017.154.024.308.024.46z"
      ></path>
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        fill="#4285F4"
        fillRule="evenodd"
        d="M23.04 12.261c0-.815-.073-1.6-.21-2.352H12v4.449h6.19a5.29 5.29 0 01-2.296 3.47v2.886h3.717c2.174-2.002 3.429-4.95 3.429-8.452z"
        clipRule="evenodd"
      ></path>
      <path
        fill="#34A853"
        fillRule="evenodd"
        d="M12 23.5c3.105 0 5.708-1.03 7.61-2.786l-3.716-2.886c-1.03.69-2.347 1.098-3.894 1.098-2.995 0-5.53-2.023-6.435-4.74H1.723v2.979A11.496 11.496 0 0012 23.5z"
        clipRule="evenodd"
      ></path>
      <path
        fill="#FBBC05"
        fillRule="evenodd"
        d="M5.565 14.185A6.913 6.913 0 015.205 12c0-.758.13-1.495.36-2.185v-2.98H1.723A11.495 11.495 0 00.5 12c0 1.856.444 3.612 1.223 5.165l3.842-2.98z"
        clipRule="evenodd"
      ></path>
      <path
        fill="#EA4335"
        fillRule="evenodd"
        d="M12 5.074c1.688 0 3.204.58 4.396 1.72l3.298-3.299C17.703 1.64 15.1.5 12 .5A11.496 11.496 0 001.723 6.835l3.842 2.98C6.47 7.097 9.005 5.074 12 5.074z"
        clipRule="evenodd"
      ></path>
    </svg>
  );
}
