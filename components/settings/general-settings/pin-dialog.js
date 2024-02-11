"use client";

import { AlertIcon, ChevronLeft, PincLockedIcon } from "@/components/icons";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { BodyLg, BodyMd, BodySm } from "@/components/ui/typography";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Otp } from "../otp";

export const PinDialog = () => {
  const [isPinDialogOpen, setPinDialogOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);

  useEffect(() => {
    setError("");
    if (step === 1 && pin.length === 4) {
      return setStep(2);
    }
    if (confirmPin.length === 4) {
      const isMatch = pin === confirmPin;
      if (isMatch) {
        setPinDialogOpen(false);
      } else {
        setError("Pin doesn't match");
      }
    }
  }, [confirmPin, pin, step]);

  const onPinChange = (value) => {
    setPin(value);
  };

  const onConfirmPinChange = (value) => {
    setConfirmPin(value);
  };

  const clearPins = () => {
    setPin("");
    setConfirmPin("");
    setStep(1);
  };

  return (
    <Dialog
      open={isPinDialogOpen}
      onOpenChange={() => {
        clearPins();
        setPinDialogOpen(!isPinDialogOpen);
      }}
    >
      <DialogTrigger aria-label="Change Pin" asChild>
        <Button intent="plain">Change Pin</Button>
      </DialogTrigger>

      <DialogContent className="max-w-md p-6">
        {step === 2 && (
          <div
            onClick={clearPins}
            className="flex items-center justify-start cursor-pointer gap-1 pb-5"
          >
            <IconButton intent="soft" label="back to create pin">
              <ChevronLeft />
            </IconButton>
            <BodyMd weight="500">Back</BodyMd>
          </div>
        )}
        <div className="w-full flex flex-col items-center justify-center gap-6">
          <div className="flex flex-col justify-center gap-4 items-center px-[72px]">
            <span aria-hidden>
              <PincLockedIcon />
            </span>
            <BodyLg weight="600">
              {step === 1
                ? "Create New Karobar Pin"
                : "Confirm your Karobar Pin"}
            </BodyLg>
          </div>
          <div className="space-y-2">
            <Otp
              key={step}
              lengh={4}
              error={confirmPin.length === 4 && error}
              inputType="password"
              onChange={step === 1 ? onPinChange : onConfirmPinChange}
              className="justify-center gap-3 font-extrabold"
            />
            {error && step === 2 && (
              <div className="flex gap-2 items-center">
                <span aria-hidden className="text-icon-error">
                  <AlertIcon />
                </span>
                <span aria-label="pin error" className="text-error text-14">
                  {error}
                </span>
              </div>
            )}
          </div>
        </div>
        <DialogFooter className="sm:justify-center gap-5 pt-5">
          <DialogClose asChild>
            <Button intent="outline" onClick={clearPins}>
              Cancel
            </Button>
          </DialogClose>
          <Button>{step === 1 ? "Continue" : "Confirm"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const DashboardDialog = ({
  open,
  onChange,
  onPinChange,
  error,
  errorMessage,
}) => {
  return (
    <Dialog open={open} onOpenChange={onChange}>
      <DialogContent className="max-w-md p-6">
        <div className="w-full flex flex-col items-center justify-center gap-6">
          <div className="flex flex-col justify-center gap-4 items-center px-[72px]">
            <span className="aria-hidden">
              <PincLockedIcon />
            </span>
            <BodyLg weight="600">Dashboard Locked</BodyLg>
            <BodySm weight="400">Enter your pin to use Karobar Web.</BodySm>
          </div>
          <div className="space-y-2">
            <Otp
              lengh={4}
              error={error}
              inputType="password"
              onChange={onPinChange}
              className="justify-center gap-3 font-extrabold"
            />
            {error && (
              <div className="flex gap-2 items-center">
                <span aria-hidden className="text-icon-error">
                  <AlertIcon />
                </span>
                <span aria-label="pin error" className="text-error text-14">
                  {errorMessage}
                </span>
              </div>
            )}
          </div>
        </div>
        <DialogFooter className="sm:justify-center gap-5 pt-5">
          <Button>Unlock</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
