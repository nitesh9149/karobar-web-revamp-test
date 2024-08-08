"use client";
import {
  Dialog,
  DialogContentBasic,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import React, { useState } from "react";
import { PlusIcon } from "@/components/icons";
import { RequestForWithdrawalForm } from "./request-for-withdrawal-form";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import checklottie from "@/public/lottie-files/success-check.json";
import Lottie from "lottie-react";
const RequestForWithdrawalDialog = React.forwardRef((props, ref) => {
  const [requestSuccessModalOpen, setRequestSuccessModalOpen] = useState(false);
  const [requestWithdrawalModalOpen, setRequestWithdrawalModalOpen] =
    useState(false);

  function withdrawalDialogOpen() {
    setRequestWithdrawalModalOpen(true);
  }

  React.useImperativeHandle(ref, () => ({
    withdrawalDialogOpen,
  }));
  function submitSuccess() {
    setRequestWithdrawalModalOpen(false);
    setRequestSuccessModalOpen(true);
    // setTimeout(() => {
    //   setRequestSuccessModalOpen(false);
    // }, 2000);
  }
  return (
    <>
      <Dialog
        open={requestWithdrawalModalOpen}
        onOpenChange={setRequestWithdrawalModalOpen}
      >
        <DialogTrigger asChild>
          <Button className="md:flex w-full" size="2" iconStart={PlusIcon}>
            Request for Withdrawal
          </Button>
        </DialogTrigger>
        <DialogContentBordered
          className="max-w-[500px]"
          title="Request For Withdraw"
        >
          <div>
            <RequestForWithdrawalForm submitSuccess={submitSuccess} />
          </div>
        </DialogContentBordered>
      </Dialog>
      <Dialog
        open={requestSuccessModalOpen}
        onOpenChange={setRequestSuccessModalOpen}
      >
        <DialogContentBasic className="max-w-[500px]">
          <div className="p-6 text-center justify-center">
            <Lottie
              className="w-[226px] h-[226px] mx-auto"
              animationData={checklottie}
              loop={false}
            />
            <HeadingLg>Withdrawal Requested Successfully!</HeadingLg>
            <BodyMd className="text-default-secondary">
              Please wait for 3-5 business days for payment to be processed.
            </BodyMd>
          </div>
        </DialogContentBasic>
      </Dialog>
    </>
  );
});
RequestForWithdrawalDialog.displayName = "RequestForWithdrawalDialog";
export { RequestForWithdrawalDialog };
