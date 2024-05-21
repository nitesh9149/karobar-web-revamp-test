"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { PlayIcon } from "../icons";
import Image from "next/image";
import { cn } from "@/utils";
import {
  Callout,
  CalloutActionWrapper,
  CalloutDescription,
  CalloutTitle,
} from "../ui/callout";

export const WatchVideo = ({ className }) => {
  const [showSection, setShowSection] = useState(
    !localStorage.getItem("isMultiusersVideo")
      ? true
      : JSON.parse(localStorage.getItem("isMultiusersVideo"))
  );
  if (!showSection) return null;
  return (
    <Callout
      className={cn(
        "p-6 flex flex-col-reverse lg:flex-row gap-4 lg:gap-0 justify-between border-border",
        className
      )}
    >
      <div className="space-y-3">
        <div className="space-y-1">
          <CalloutTitle>Multi Users</CalloutTitle>
          <CalloutDescription className="max-w-[654px]">
            Easily add your staff and managers to your business with multi-user
            access. Customize their permissions effortlessly as needed.
          </CalloutDescription>
        </div>
        <CalloutActionWrapper>
          <Button
            iconStart={PlayIcon}
            iconStartClassName="!text-icon-primary group-hover:text-icon-primary"
            intent="outline"
            size="2"
          >
            Watch Video
          </Button>
          <Button
            onClick={() => {
              setShowSection(false);
              localStorage.setItem("isMultiusersVideo", false);
            }}
            intent="plain"
            size="2"
            aria-description="Close Watch Video Section"
            className="text-default-secondary"
          >
            Close
          </Button>
        </CalloutActionWrapper>
      </div>
      <figure className="relative w-[96.8px] mx-auto lg:mx-0 aspect-square overflow-hidden">
        <Image src="/img/manage-staffs-info.png" alt="frame image" fill />
      </figure>
    </Callout>
  );
};
