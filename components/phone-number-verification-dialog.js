import React, { Fragment, useCallback, useState } from "react";
import { Dialog, DialogContentBasic } from "./ui/dialog";
import { AddPhoneNumberForm } from "./settings/my-account/add-phone-number";
import { IconButton } from "./ui/icon-button";
import { ChevronLeft } from "./icons";
import { OtpContainer } from "./settings/my-account/otp-container";
import { useSelectedCountry } from "@/context/country";

export function PhoneNumberVerificationDialog({
  isPhoneDialogOpen,
  setPhoneDialogOpen,
  triggerRef,
}) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const { country } = useSelectedCountry();
  const [isOtpDialogOpen, setOtpDialogOpen] = useState(false);

  function openOtpDialog() {
    setPhoneDialogOpen(false);
    setOtpDialogOpen(true);
  }

  const closeOtpDialog = useCallback(() => setOtpDialogOpen(false), []);

  const manageFocusOnClose = (event) => {
    if (triggerRef?.current && !isOtpDialogOpen) {
      event.preventDefault();
      triggerRef.current.focus();
    }
  };

  return (
    <Fragment>
      <Dialog open={isPhoneDialogOpen} onOpenChange={setPhoneDialogOpen}>
        <DialogContentBasic
          title="Add Phone Number"
          onCloseAutoFocus={manageFocusOnClose}
          description="You must need to verify phone number to connect with karobar account."
          className="max-w-[500px]"
        >
          <AddPhoneNumberForm
            updatePhoneNumber={setPhoneNumber}
            openOtpDialog={openOtpDialog}
          />
        </DialogContentBasic>
      </Dialog>

      <Dialog open={isOtpDialogOpen} onOpenChange={setOtpDialogOpen}>
        <DialogContentBasic
          onCloseAutoFocus={manageFocusOnClose}
          title="Verify OTP"
          description={`An OTP code has been sent to ${country.dialCode} ${phoneNumber}`}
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
            afterSuccess={closeOtpDialog}
          />
        </DialogContentBasic>
      </Dialog>
    </Fragment>
  );
}
