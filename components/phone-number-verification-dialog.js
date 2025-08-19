import React, { Fragment, useCallback, useState } from "react";
import { Dialog, DialogBack, DialogContentBasic } from "./ui/dialog";
import { AddPhoneNumberForm } from "../features/user/components/add-phone-number";
import { OtpContainer } from "../features/user/components/otp-container";
import { useUserCountry } from "@/hooks/use-user-country";
import { useTranslation } from "next-i18next";
import { region } from "@/config/region";

export function PhoneNumberVerificationDialog({
  isPhoneDialogOpen,
  setPhoneDialogOpen,
  triggerRef,
}) {
  const { t } = useTranslation();
  const country = useUserCountry();
  const [phoneNumber, setPhoneNumber] = useState("");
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
          className="max-w-[500px]"
          title="addPhoneNumber"
          onCloseAutoFocus={manageFocusOnClose}
          description={t("verifyPhoneNumberToConnectAppFill", {
            app: region.appName,
          })}
        >
          <AddPhoneNumberForm
            updatePhoneNumber={setPhoneNumber}
            openOtpDialog={openOtpDialog}
          />
        </DialogContentBasic>
      </Dialog>

      <Dialog open={isOtpDialogOpen} onOpenChange={setOtpDialogOpen}>
        <DialogContentBasic
          title="verifyOTP"
          description={t("enterVerificationCode", {
            code: country.phoneNumberCode,
            phone: phoneNumber,
          })}
          onCloseAutoFocus={manageFocusOnClose}
          leadingNode={
            <DialogBack
              onClick={() => {
                setOtpDialogOpen(false);
                setPhoneDialogOpen(true);
              }}
            />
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
