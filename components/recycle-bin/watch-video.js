"use client";
import React, { useState } from "react";
import { Button } from "../ui/button";
import { PlayIcon } from "../icons";
import Image from "next/image";
import { BodySm } from "../ui/typography";

export const WatchVideo = () => {
  const [showSection, setShowSection] = useState(true);
  if (!showSection) return null;
  return (
    <div className="p-4 mb-4 space-y-3 rounded-4 bg-background border border-soft">
      <div className="flex items-center">
        <BodySm className="max-w-[260px]">
          Easily access deleted invoices, payments, transactions, and more.
          Restore with a simple click when necessary.
        </BodySm>
        <figure className="relative w-[96.8px] aspect-square overflow-hidden">
          <Image src="/img/frame.png" alt="frame image" fill />
        </figure>
      </div>
      <div className="flex gap-4 items-center">
        <Button iconStart={PlayIcon} intent="outline" size="2">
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
      </div>
    </div>
  );
};
