"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { cn, getYoutubeIdFromEmbedLink } from "@/utils";
import {
  Callout,
  CalloutActionWrapper,
  CalloutDescription,
  CalloutTitle,
} from "@/components/ui/callout";
import { WatchVideoDialog } from "@/components/watch-video-dialog";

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
            Add your business staffs to manage your business together. You can
            customize their roles & permission access as needed.
          </CalloutDescription>
        </div>
        <CalloutActionWrapper>
          {/* <WatchVideoDialog
            className="px-3 pb-2"
            intent="outline"
            size="2"
            iconStartClassName="!text-icon-primary group-hover:text-icon-primary"
            videoLabel="Watch Video"
            linkEmbed={getYoutubeIdFromEmbedLink(
              "https://www.youtube.com/watch?v=SPb4om-KVeI&t=3s"
            )}
            title="आज नगद, भोली उधारो । Business को सबै हिसाब-किताब राख्न सजिलो र Free!"
          /> */}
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
