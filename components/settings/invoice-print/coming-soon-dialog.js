import React, { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContentBase,
  DialogTrigger,
} from "@/components/ui/dialog";
import Image from "next/image";
import { BodySm, HeadingLg } from "@/components/ui/typography";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePostFeatureWaitList } from "@/query-mutations/invoice-settings";
import { useToast } from "@/hooks/use-toast";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

const ThermalPrintComingSoonDialog = ({ children }) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [isOpen, setOpen] = useState(false);

  const postFeatureWaitList = usePostFeatureWaitList({
    onSuccess: (response) => {
      setOpen(false);
      const message = response?.detail ?? t("subscribedToFeature");
      toast({ intent: "successOutline", title: message });
    },
    onError: ({ response }) => {
      const message =
        response?.data?.user?.[0] ??
        response?.data?.detail ??
        t("somethingWentWrong");

      toast({ intent: "destructiveOutline", title: message });
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBase className="max-w-[400px]">
        <figure className="w-full aspect-[1.7] relative overflow-hidden">
          <Image
            src="/img/thermal-print.png"
            alt="thermal print coming soon"
            className="object-contain"
            fill
          />
        </figure>
        <div className="py-6 flex justify-center">
          <Badge intent="secondarySolid">{t("comingSoon")}</Badge>
        </div>
        <div className="space-y-3 text-center">
          <HeadingLg>{t("thermalInvoiceAndPrint")}</HeadingLg>
          <BodySm>{t("excitedAboutThermalInvoicesAndPrint")}</BodySm>
        </div>
        <div className="pt-6 flex gap-3">
          <ButtonWithLoader
            className="w-full order-1"
            disabledAndLoading={postFeatureWaitList.isPending}
            onClick={() => {
              mixpanel.trackNotifyMe({ thermalPrinter: true });
              postFeatureWaitList.mutate({ feature: "thermal_invoice_print" });
            }}
          >
            {t("notifyMe")}
          </ButtonWithLoader>

          <DialogClose asChild>
            <Button intent="outline" className="w-full">
              {t("close")}
            </Button>
          </DialogClose>
        </div>
      </DialogContentBase>
    </Dialog>
  );
};

export { ThermalPrintComingSoonDialog };
