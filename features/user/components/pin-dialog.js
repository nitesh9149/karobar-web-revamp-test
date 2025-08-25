import { ChevronLeft, PinLockedIcon } from "@/components/icons";
import {
  DialogClose,
  DialogContentBase,
  DialogFooter,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { BodyLg, BodyMd } from "@/components/ui/typography";
import { useEffect, useState } from "react";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useToast } from "@/hooks/use-toast";
import Cookies from "js-cookie";
import { APPLOCK_STATUS } from "@/data/constants";
import { cn } from "@/utils";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import {
  useCreateAppLock,
  useDisableAppLock,
  useEncryptData,
  useUnlockAppLock,
} from "../queries-mutations";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { region } from "@/config/region";

const maxOtpLength = 4;

function PinDialogContent({ children }) {
  return (
    <DialogContentBase className="max-w-[400px]">{children}</DialogContentBase>
  );
}

const ChangePinForm = ({ afterSuccess }) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmNewPin, setConfirmNewPin] = useState("");

  const createAppLockMutation = useCreateAppLock({
    onSuccess: () => {
      mixpanel.trackAppSettings({ changePin: true });
      afterSuccess();
      toast({ title: t("appLockUpdatedSuccessfully") });
    },
  });

  const unlockAppLockMutation = useUnlockAppLock({
    onError: (error) => {
      setCurrentPin("");
      toast({
        intent: "destructiveOutline",
        title: error.response.data?.detail ?? t("somethingWentWrong"),
      });
    },
    onSuccess: () => {
      setStep(1);
    },
  });

  const handleSubmitPin = (e) => {
    e.preventDefault();
  };

  function handleBack() {
    setStep(step - 1);
  }

  return (
    <form onSubmit={handleSubmitPin}>
      {step !== 0 && (
        <div
          onClick={handleBack}
          className="flex items-center justify-start cursor-pointer gap-1 pb-5"
        >
          <IconButton intent="ghost" label="back to create pin" size="1">
            <ChevronLeft />
          </IconButton>
          <BodyMd className="font-medium">{t("back")}</BodyMd>
        </div>
      )}

      <div className="w-full flex flex-col items-center justify-center gap-6 pb-6">
        <div className="flex flex-col justify-center gap-4 items-center">
          <span aria-hidden>
            <PinLockedIcon />
          </span>
          <BodyLg className="font-semibold">
            {t(
              step === 0
                ? "enterAppLockPin"
                : step === 1
                  ? "enterNewAppLockPin"
                  : "confirmAppLockPin",
            )}
          </BodyLg>
        </div>

        <div className="space-y-3">
          <InputOTP
            maxLength={maxOtpLength}
            value={
              step === 0 ? currentPin : step === 1 ? newPin : confirmNewPin
            }
            onChange={(value) => {
              if (step === 0) {
                setCurrentPin(value);
              } else if (step === 1) {
                setNewPin(value);
              } else {
                setConfirmNewPin(value);
              }

              if (value.length === maxOtpLength && step === 0) {
                unlockAppLockMutation.mutate({ pin_code: value });
              } else if (step === 1 && value.length === maxOtpLength) {
                const isSamePinAsCurrent = currentPin === value;
                if (isSamePinAsCurrent) {
                  toast({
                    intent: "destructiveOutline",
                    title: t("newPinNotSameAsCurrentPin"),
                  });
                  return;
                }
                setStep(step + 1);
              } else if (value.length === maxOtpLength) {
                const isMatch = newPin === value;
                if (!isMatch) {
                  setConfirmNewPin("");
                  toast({
                    title: t("pinDoesnotMatch"),
                    intent: "destructiveOutline",
                  });
                } else {
                  createAppLockMutation.mutate({
                    pin_code: value,
                  });
                }
              }
            }}
          >
            <InputOTPGroup>
              {[...Array(maxOtpLength).keys()].map((idx) => (
                <InputOTPSlot type="password" key={idx} index={idx} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
      </div>

      <DialogFooter
        className={cn(
          "pb-0 pt-4",
          step === 0 ? "sm:justify-between" : "sm:justify-center ",
        )}
      >
        {step === 0 ? (
          <Button
            intent="none"
            onClick={() => setStep(1)}
            className="text-default underline text-14"
          >
            {t("resetPin")}
          </Button>
        ) : (
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
        )}

        {step === 0 || step === 1 ? (
          <ButtonWithLoader
            type="submit"
            disabled={(step === 0 ? currentPin : newPin).length < maxOtpLength}
            disabledAndLoading={unlockAppLockMutation.isPending}
          >
            {t("continue")}
          </ButtonWithLoader>
        ) : (
          <ButtonWithLoader
            type="submit"
            disabled={confirmNewPin.length < maxOtpLength}
            disabledAndLoading={createAppLockMutation.isPending}
          >
            {t("confirm")}
          </ButtonWithLoader>
        )}
      </DialogFooter>
    </form>
  );
};

function CreatePinForm({ afterSuccess }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [pin, setPin] = useState("");
  const [step, setStep] = useState(0);
  const [confirmPin, setConfirmPin] = useState("");

  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    })),
  );

  const { mutate: encryptDataFn, isPending: isEncryptingDataPending } =
    useEncryptData({
      onSuccess: () => {
        afterSuccess();

        updateUserInfo({
          ...user,
          meta: {
            ...user.meta,
            userSettings: {
              ...user.meta.userSettings,
              appLockEnabled: true,
            },
          },
        });
        toast({ title: t("appLockPinAddedSuccessfully") });
      },
    });

  const { mutate: createAppLock, isPending } = useCreateAppLock({
    onSuccess: () => {
      mixpanel.trackAppSettings({ appLock: true });
      encryptDataFn({ unlocked: true });
    },
  });

  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="w-full flex flex-col items-center justify-center gap-6 pb-6">
        <div className="flex flex-col justify-center gap-4 items-center">
          <span aria-hidden>
            <PinLockedIcon />
          </span>
          <BodyLg className="font-semibold">
            {t(step === 0 ? "enterNewAppLockPin" : "confirmAppLockPin")}
          </BodyLg>
        </div>

        <div className="space-y-3">
          <InputOTP
            maxLength={maxOtpLength}
            value={step === 0 ? pin : confirmPin}
            onChange={(value) => {
              if (step === 0) {
                setPin(value);
              } else {
                setConfirmPin(value);
              }

              if (value.length === maxOtpLength) {
                if (step === 0) {
                  setStep(1);
                } else {
                  // At this point the value that is being passed is of confirmPin
                  const isMatch = pin === value;
                  if (!isMatch) {
                    setConfirmPin("");
                    toast({
                      title: t("pinDoesnotMatch"),
                      intent: "destructiveOutline",
                    });
                  } else {
                    createAppLock({
                      pin_code: pin,
                    });
                  }
                }
              }
            }}
          >
            <InputOTPGroup>
              {[...Array(maxOtpLength).keys()].map((idx) => (
                <InputOTPSlot type="password" key={idx} index={idx} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
      </div>

      <DialogFooter className="sm:justify-center pb-0 pt-4">
        <DialogClose asChild>
          <Button intent="outline">{t("cancel")}</Button>
        </DialogClose>
        {step === 0 ? (
          <Button type="submit" disabled={pin.length !== maxOtpLength}>
            {t("continue")}
          </Button>
        ) : (
          <ButtonWithLoader
            type="submit"
            disabledAndLoading={isPending || isEncryptingDataPending}
            disabled={confirmPin.length !== maxOtpLength}
          >
            {t("confirm")}
          </ButtonWithLoader>
        )}
      </DialogFooter>
    </form>
  );
}

function DisablePinForm({ afterSuccess }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [pin, setPin] = useState("");

  const { user, updateUserInfo } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      updateUserInfo: state.updateUserInfo,
    })),
  );

  const { mutate: disableAppLockFn, isPending } = useDisableAppLock({
    onSuccess(data) {
      Cookies.remove(APPLOCK_STATUS);
      mixpanel.trackAppSettings({ appLock: false });
      afterSuccess(data);
      updateUserInfo({
        ...user,
        meta: {
          ...user.meta,
          userSettings: {
            ...user.meta.userSettings,
            appLockEnabled: false,
          },
        },
      });

      toast({
        title: t("pinDisabledSuccessfully"),
      });
    },
    onError(error) {
      setPin("");
      toast({
        intent: "destructiveOutline",
        title: error.response.data?.detail || t("somethingWentWrong"),
      });
    },
  });

  function handleSubmit(event) {
    event.preventDefault();
  }

  useEffect(() => {
    if (pin.length === maxOtpLength) {
      disableAppLockFn({
        pin_code: pin,
      });
    }
  }, [disableAppLockFn, pin]);

  return (
    <form onSubmit={handleSubmit}>
      <div className="w-full flex flex-col items-center justify-center gap-6 pb-6">
        <div className="flex flex-col justify-center gap-4 items-center">
          <span aria-hidden>
            <PinLockedIcon />
          </span>
          <BodyLg className="font-semibold">
            {t("enterYourAppPinFill", { app: region.appName })}
          </BodyLg>
        </div>

        <div className="space-y-3">
          <InputOTP maxLength={maxOtpLength} value={pin} onChange={setPin}>
            <InputOTPGroup>
              {[...Array(maxOtpLength).keys()].map((idx) => (
                <InputOTPSlot type="password" key={idx} index={idx} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
      </div>

      <DialogFooter className="sm:justify-center pb-0 pt-4">
        <DialogClose asChild>
          <Button intent="outline">{t("cancel")}</Button>
        </DialogClose>

        <ButtonWithLoader
          type="submit"
          disabled={pin.length !== maxOtpLength}
          disabledAndLoading={isPending}
        >
          {t("disableAppLock")}
        </ButtonWithLoader>
      </DialogFooter>
    </form>
  );
}

export { PinDialogContent, ChangePinForm, CreatePinForm, DisablePinForm };
