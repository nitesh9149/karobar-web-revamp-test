"use client";

import { AlertIcon, ChevronLeft, PinLockedIcon } from "@/components/icons";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { BodyLg, BodyMd, BodySm } from "@/components/ui/typography";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Otp } from "../otp";

export const ChangePinSection = ({ closePinDialog }) => {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);

  useEffect(() => {
    setError("");
    if (confirmPin.length === 4) {
      const isMatch = pin === confirmPin;
      if (isMatch) {
        closePinDialog();
      } else {
        setError("Pin doesn't match");
      }
    }
  }, [confirmPin, pin, closePinDialog]);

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

  const submitPin = (e) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
    }
  };

  return (
    <form onSubmit={submitPin} className="p-6">
      {step === 2 && (
        <div
          onClick={clearPins}
          className="flex items-center justify-start cursor-pointer gap-1 pb-5"
        >
          <IconButton intent="ghost" label="back to create pin">
            <ChevronLeft />
          </IconButton>
          <BodyMd weight="500">Back</BodyMd>
        </div>
      )}
      <div className="w-full flex flex-col items-center justify-center gap-6">
        <div className="flex flex-col justify-center gap-4 items-center px-[72px]">
          <span aria-hidden>
            <PinLockedIcon />
          </span>
          <BodyLg weight="600" id={step === 1 ? "createPin" : "confirmPin"}>
            {step === 1 ? "Create New Karobar Pin" : "Confirm Your Karobar Pin"}
          </BodyLg>
        </div>
        <div className="space-y-2">
          <Otp
            aria-describedby={
              error ? "pinError" : step === 1 ? "createPin" : "confirmPin"
            }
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
              <span id="pinError" className="text-error text-14">
                {error}
              </span>
            </div>
          )}
        </div>
      </div>
      <DialogFooter className="sm:justify-center gap-5 pt-5">
        <DialogClose asChild>
          <Button
            aria-label="Close Pin Dialog"
            intent="outline"
            onClick={clearPins}
          >
            Cancel
          </Button>
        </DialogClose>
        {step === 1 ? (
          <Button
            aria-label="Continue To Next Step"
            disabled={pin.length < 4}
            type="submit"
          >
            Continue
          </Button>
        ) : (
          <Button
            disabled={pin.length < 4}
            type="submit"
            aria-label="Submit Pin"
          >
            Confirm
          </Button>
        )}
      </DialogFooter>
    </form>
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
              <PinLockedIcon />
            </span>
            <BodyLg weight="600">Dashboard Locked</BodyLg>
            <BodySm weight="400" id="dashboardPin">
              Enter your pin to use Karobar Web.
            </BodySm>
          </div>
          <div className="space-y-2">
            <Otp
              aria-describedby={error ? "dashboardPinError" : "dashboardPin"}
              lengh={4}
              error={error}
              inputType="password"
              onChange={onPinChange}
              className="justify-center gap-3 font-extrabold text-primary"
            />
            {error && (
              <div className="flex gap-2 items-center">
                <span aria-hidden className="text-icon-error">
                  <AlertIcon />
                </span>
                <span id="dashboardPinError" className="text-error text-14">
                  {errorMessage}
                </span>
              </div>
            )}
          </div>
        </div>
        <DialogFooter className="sm:justify-center gap-5 pt-5">
          <Button aria-label="Submit Pin">Unlock</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
