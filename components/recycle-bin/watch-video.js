"use client";
import React, { useState } from "react";
import { Button } from "../ui/button";
import Image from "next/image";
import { WatchVideoButton } from "../watch-video-button";
import {
  Callout,
  CalloutActionWrapper,
  CalloutDescription,
} from "../ui/callout";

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
          <Image src="/img/frame.png" alt="frame image" fill />
        </figure>
      </div>
      <CalloutActionWrapper>
        <WatchVideoButton />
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
