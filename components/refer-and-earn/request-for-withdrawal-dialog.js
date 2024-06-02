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
import { BodyMd, HeadingLg } from "../ui/typography";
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
  }
  return (
    <>
      <Dialog
        open={requestWithdrawalModalOpen}
        onOpenChange={setRequestWithdrawalModalOpen}
      >
        <DialogTrigger asChild>
          <Button className="md:flex hidden" size="2" iconStart={PlusIcon}>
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
            <iframe
              className="mx-auto"
              width="226"
              height="226"
              title="withdrawal request success"
              src="https://lottie.host/embed/5d6932e1-9f98-4535-a661-1e05368bf0d1/xEcFksQ5A9.json"
            ></iframe>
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
