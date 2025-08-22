import React, { useState } from "react";
import { ButtonWithLoader } from "@/components/ui/button";
import {
  Dialog,
  DialogContentBasic,
  DialogFooter,
} from "@/components/ui/dialog";
import { BodyMd, HeadingMd } from "@/components/ui/typography";
import { getFirstCharUpperCase } from "@/utils";
import Avatar from "@/components/avatar";
import { useHandleStaffInvitation } from "../queries-mutations";
import { useRouter } from "next/router";
import { useTranslation } from "@/lib/next-i18next";

function AcceptRejectStaffInvitationDialog({
  logo,
  role,
  sentBy,
  businessName,
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const [open, setOpen] = useState(true);
  const [status, setStatus] = useState(null);

  const { mutate, isPending } = useHandleStaffInvitation(status, {
    onSuccess: () => {
      setOpen(false);
      if (status === "rejected") {
        router.replace("/");
      }
    },
  });

  function handleInvitationStatus(status) {
    if (isPending) return;
    setStatus(status);
    mutate({ status });
  }

  const showLoaderInAccept = status === "accepted" && isPending;
  const showLoaderInReject = status === "rejected" && isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContentBasic
        title={t("invitationToJoinAsRoleFill", { role })}
        description="onlyJoinTheBusinessYouKnow"
      >
        <div className="flex items-center  gap-x-2 border border-soft rounded-4 p-3 mt-4">
          <Avatar
            size="2"
            src={logo}
            alt={`Business Logo of ${businessName}`}
            fallback={getFirstCharUpperCase(businessName)}
            className="rounded-full"
          />

          <div className="space-y-1">
            <HeadingMd>{businessName}</HeadingMd>
            <BodyMd className="text-default-secondary">By {sentBy}</BodyMd>
          </div>
        </div>
        <DialogFooter>
          <ButtonWithLoader
            size="2"
            disabledAndLoading={showLoaderInAccept}
            disabled={showLoaderInReject}
            onClick={() => handleInvitationStatus("accepted")}
          >
            {t("accept")}
          </ButtonWithLoader>
          <ButtonWithLoader
            size="2"
            intent="dangerOutline"
            disabledAndLoading={showLoaderInReject}
            disabled={showLoaderInAccept}
            onClick={() => handleInvitationStatus("rejected")}
            className="-order-last"
          >
            {t("reject")}
          </ButtonWithLoader>
        </DialogFooter>
      </DialogContentBasic>
    </Dialog>
  );
}

export { AcceptRejectStaffInvitationDialog };
