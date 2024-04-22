"use client";
import React, { useState } from "react";
import { Button } from "../ui/button";
import Image from "next/image";
import {
  Callout,
  CalloutActionWrapper,
  CalloutDescription,
} from "../ui/callout";
import { PlayIcon } from "../icons";

export const WatchVideo = () => {
  const [showSection, setShowSection] = useState(true);
  if (!showSection) return null;
  return (
    <Callout className="mb-4">
      <div className="flex items-center">
        <CalloutDescription className="max-w-[260px]">
          Easily access deleted invoices, payments, transactions, and more.
          Restore with a simple click when necessary.
        </CalloutDescription>
        <figure className="relative w-[96.8px] aspect-square overflow-hidden">
          <Image src="/img/Frame.png" alt="frame image" fill />
        </figure>
      </div>
      <CalloutActionWrapper>
        <Button
          iconStart={PlayIcon}
          iconStartClassName="text-icon-primary group-hover:text-icon-primary"
          intent="outline"
          size="2"
        >
          Watch Video
        </Button>
        <Button
          onClick={() => setShowSection(false)}
          intent="plain"
          size="2"
          className="text-default-secondary"
        >
          Close
        </Button>
      </CalloutActionWrapper>
    </Callout>
  );
};
