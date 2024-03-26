"use client";
import React, { useState } from "react";
import { Button } from "../ui/button";
import { PlayIcon } from "../icons";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  Callout,
  CalloutActionWrapper,
  CalloutDescription,
  CalloutTitle,
} from "../ui/callout";

export const WatchVideo = ({ className }) => {
  const [showSection, setShowSection] = useState(true);
  if (!showSection) return null;
  return (
    <Callout
      className={cn(
        "p-6 flex flex-col-reverse lg:flex-row gap-4 lg:gap-0 items-center justify-between border-border",
        className
      )}
    >
      <div className="space-y-3">
        <div className="space-y-1">
          <CalloutTitle>Multi Users</CalloutTitle>
          <CalloutDescription id="sectionDesc" className="max-w-[654px]">
            Easily add your staff and managers to your business with multi-user
            access. Customize their permissions effortlessly as needed.
          </CalloutDescription>
        </div>
        <CalloutActionWrapper>
          <Button aria-describedby="sectionDesc" intent="outline" size="2">
            <span aria-hidden className="text-icon-primary">
              <PlayIcon />
            </span>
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
        </CalloutActionWrapper>
      </div>
      <figure className="relative w-[96.8px] aspect-square overflow-hidden">
        <Image src="/img/manage-staffs-info.png" alt="frame image" fill />
      </figure>
    </Callout>
  );
};
