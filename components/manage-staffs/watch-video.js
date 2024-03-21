"use client";
import React, { useState } from "react";
import { Button } from "../ui/button";
import { PlayIcon } from "../icons";
import Image from "next/image";
import { BodySm, HeadingMd } from "../ui/typography";
import { cn } from "@/lib/utils";

export const WatchVideo = ({ className }) => {
  const [showSection, setShowSection] = useState(true);
  if (!showSection) return null;
  return (
    <div
      className={cn(
        "p-6 flex flex-col-reverse lg:flex-row gap-4 lg:gap-0 items-center justify-between rounded-4 bg-background border border-soft",
        className
      )}
    >
      <div className="space-y-3">
        <div className="space-y-1">
          <HeadingMd>Multi Users</HeadingMd>
          <BodySm id="sectionDesc" className="max-w-[654px]">
            Easily add your staff and managers to your business with multi-user
            access. Customize their permissions effortlessly as needed.
          </BodySm>
        </div>
        <div className="flex gap-4 items-center">
          <Button
            aria-describedby="sectionDesc"
            iconStart={PlayIcon}
            intent="outline"
            size="2"
          >
            Watch Video
          </Button>
          <Button
            onClick={() => setShowSection(false)}
            intent="plain"
            size="2"
            aria-description="Close Watch Video Section"
            className="text-default-secondary"
          >
            Close
          </Button>
        </div>
      </div>
      <figure className="relative w-[96.8px] aspect-square overflow-hidden">
        <Image src="/img/manage-staffs-info.png" alt="frame image" fill />
      </figure>
    </div>
  );
};
