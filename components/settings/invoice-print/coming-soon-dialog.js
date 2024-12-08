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

const ThermalPrintComingSoonDialog = ({ children }) => {
  const [isOpen, setOpen] = useState(false);
  const { toast } = useToast();

  const postFeatureWaitList = usePostFeatureWaitList({
    onSuccess: (response) => {
      const message = response?.detail ?? "Subscribed to the Feature";
      toast({ intent: "successOutline", title: message });
      setOpen(false);
    },
    onError: ({ response }) => {
      const message = response?.data?.user?.[0] ?? "Something went wrong";
      console.log({ response });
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
          <Badge intent="secondarySolid">Coming Soon</Badge>
        </div>
        <div className="space-y-3 text-center">
          <HeadingLg>Thermal Invoice & Print</HeadingLg>
          <BodySm>
            So excited to tell you that thermal invoices & print is almost here!
            Wanna be the first to try?
          </BodySm>
        </div>
        <div className="pt-6 flex gap-3">
          <DialogClose asChild>
            <Button intent="outline" className="w-full">
              Close
            </Button>
          </DialogClose>
          <ButtonWithLoader
            disabledAndLoading={postFeatureWaitList.isPending}
            onClick={() => {
              mixpanel.trackNotifyMe({ thermalPrinter: true });

              postFeatureWaitList.mutate({
                feature: "thermal_invoice_print",
              });
            }}
            className="w-full"
          >
            Notify Me
          </ButtonWithLoader>
        </div>
      </DialogContentBase>
    </Dialog>
  );
};

export { ThermalPrintComingSoonDialog };
