import React, { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContentBase,
  DialogTrigger,
} from "@/components/ui/dialog";
import Image from "next/image";
import { BodySm, HeadingLg } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const ThermalPrintComingSoonDialog = ({ children }) => {
  const [isOpen, setOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogTrigger>{children}</DialogTrigger>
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
          <DialogClose className="w-full">
            <Button intent="outline" className="w-full">
              Close
            </Button>
          </DialogClose>
          <Button className="w-full">Notify Me</Button>
        </div>
      </DialogContentBase>
    </Dialog>
  );
};

export { ThermalPrintComingSoonDialog };
