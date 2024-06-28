import { ChevronLeft, PinLockedIcon } from "@/components/icons";
import {
  DialogClose,
  DialogContentBase,
  DialogFooter,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { BodyLg, BodyMd } from "@/components/ui/typography";
import { useState } from "react";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  useCreateAppLock,
  useDisableAppLock,
  useUnlockAppLock,
} from "@/query-mutations/user";
import { useToast } from "@/hooks/use-toast";
import Cookies from "js-cookie";
import { APPLOCK_STATUS } from "@/data/constants";
import { useAuth } from "@/context/auth";

const maxOtpLength = 4;

function PinDialogContent({ children }) {
  return (
    <DialogContentBase className="max-w-[400px]">{children}</DialogContentBase>
  );
}

const ChangePinForm = ({ afterSuccess }) => {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmNewPin, setConfirmNewPin] = useState("");

  const createAppLockMutation = useCreateAppLock({
    onSuccess: (data) => {
      toast({
        title: data?.detail,
      });
      afterSuccess(data);
    },
    onError: (error) => {
      console.log({ error });
    },
  });

  const unlockAppLockMutation = useUnlockAppLock({
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error.response.data?.detail ?? "Something went wrong!!",
      });
    },
    onSuccess: () => {
      setStep(1);
    },
  });

  const handleSubmitPin = (e) => {
    e.preventDefault();

    if (step === 0) {
      unlockAppLockMutation.mutate({ pin_code: currentPin });
      return;
    } else if (step === 1) {
      const isSamePinAsCurrent = currentPin === newPin;
      if (isSamePinAsCurrent) {
        toast({
          title: "New pin shouldn't be same as the current pin",
          intent: "destructiveOutline",
        });

        return;
      }
      setStep(step + 1);
    } else {
      const isMatch = newPin === confirmNewPin;
      if (!isMatch) {
        toast({
          title: "Pin doesn't match",
          intent: "destructiveOutline",
        });
      } else {
        createAppLockMutation.mutate({
          pin_code: newPin,
        });
      }
    }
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
          <BodyMd className="font-medium">Back</BodyMd>
        </div>
      )}

      <div className="w-full flex flex-col items-center justify-center gap-6 pb-6">
        <div className="flex flex-col justify-center gap-4 items-center">
          <span aria-hidden>
            <PinLockedIcon />
          </span>
          <BodyLg className="font-semibold">
            {step === 0
              ? "Enter your pin to change pin"
              : step === 1
              ? "Create New Karobar Pin"
              : "Confirm Your Karobar Pin"}
          </BodyLg>
        </div>

        <div className="space-y-3">
          <InputOTP
            maxLength={maxOtpLength}
            value={
              step === 0 ? currentPin : step === 1 ? newPin : confirmNewPin
            }
            onChange={
              step === 0
                ? setCurrentPin
                : step === 1
                ? setNewPin
                : setConfirmNewPin
            }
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
          <Button aria-label="Close Pin Dialog" intent="outline">
            Cancel
          </Button>
        </DialogClose>
        {step === 0 || step === 1 ? (
          <ButtonWithLoader
            type="submit"
            disabled={(step === 0 ? currentPin : newPin).length < maxOtpLength}
            disabledAndLoading={unlockAppLockMutation.isPending}
          >
            Continue
          </ButtonWithLoader>
        ) : (
          <ButtonWithLoader
            type="submit"
            disabled={confirmNewPin.length < maxOtpLength}
            disabledAndLoading={createAppLockMutation.isPending}
          >
            Confirm
          </ButtonWithLoader>
        )}
      </DialogFooter>
    </form>
  );
};

function CreatePinForm({ afterSuccess }) {
  const { toast } = useToast();
  const [pin, setPin] = useState("");
  const [step, setStep] = useState(0);
  const [confirmPin, setConfirmPin] = useState("");
  const { user, setUserInfo } = useAuth();

  const { mutate: createAppLock, isPending } = useCreateAppLock({
    onSuccess: (data) => {
      console.log({ data });
      afterSuccess(data);
      setUserInfo({
        ...user,
        meta: {
          ...user.meta,
          userSettings: {
            ...user.meta.userSettings,
            appLockEnabled: true,
          },
        },
      });

      toast({
        title: data?.detail ?? "Pin created successfully",
      });
    },

    onError: (error) => {
      console.log({ error });
    },
  });

  function handleSubmit(event) {
    event.preventDefault();

    if (step === 0) {
      setStep(1);
      return;
    }

    const isMatch = pin === confirmPin;

    if (!isMatch) {
      toast({ title: "Pin doesn't match", intent: "destructiveOutline" });
    } else {
      createAppLock({
        pin_code: pin,
      });
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="w-full flex flex-col items-center justify-center gap-6 pb-6">
        <div className="flex flex-col justify-center gap-4 items-center">
          <span aria-hidden>
            <PinLockedIcon />
          </span>
          <BodyLg className="font-semibold">
            {step === 0 ? "Create New Karobar Pin" : "Confirm Your Karobar Pin"}
          </BodyLg>
        </div>

        <div className="space-y-3">
          <InputOTP
            maxLength={maxOtpLength}
            value={step === 0 ? pin : confirmPin}
            onChange={step === 0 ? setPin : setConfirmPin}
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
          <Button intent="outline">Cancel</Button>
        </DialogClose>
        {step === 0 ? (
          <Button type="submit" disabled={pin.length < maxOtpLength}>
            Continue
          </Button>
        ) : (
          <ButtonWithLoader
            type="submit"
            disabledAndLoading={isPending}
            disabled={confirmPin.length < maxOtpLength}
          >
            Confirm
          </ButtonWithLoader>
        )}
      </DialogFooter>
    </form>
  );
}

function DisablePinForm({ afterSuccess }) {
  const { toast } = useToast();
  const [pin, setPin] = useState("");
  const { user, setUserInfo } = useAuth();

  const disableAppLockMutation = useDisableAppLock({
    onSuccess(data) {
      Cookies.remove(APPLOCK_STATUS);
      afterSuccess(data);
      setUserInfo({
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
        title: data.detail || "Pin Disabled Successfully",
      });
    },
    onError(error) {
      setPin("");
      toast({
        intent: "destructiveOutline",
        title: error.response.data?.detail || "Something went wrong!!",
      });
    },
  });

  function handleSubmit(event) {
    event.preventDefault();

    disableAppLockMutation.mutate({
      pin_code: pin,
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="w-full flex flex-col items-center justify-center gap-6 pb-6">
        <div className="flex flex-col justify-center gap-4 items-center">
          <span aria-hidden>
            <PinLockedIcon />
          </span>
          <BodyLg className="font-semibold">Enter Your Karobar Pin</BodyLg>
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
          <Button intent="outline">Cancel</Button>
        </DialogClose>

        <ButtonWithLoader
          type="submit"
          disabled={pin.length < maxOtpLength}
          disabledAndLoading={disableAppLockMutation.isPending}
        >
          Disable App Lock
        </ButtonWithLoader>
      </DialogFooter>
    </form>
  );
}

export { PinDialogContent, ChangePinForm, CreatePinForm, DisablePinForm };
