import React from "react";
import { BodySm, HeadingSm } from "../../../components/ui/typography";
import { IconButton } from "../../../components/ui/icon-button";
import { CrossIcon } from "../../../components/icons";
import VisuallyHidden from "../../../components/ui/visually-hidden";

export function InsightsCalloutCard({ title, description, children, onClose }) {
  return (
    <li className="basis-full flex-shrink-0 p-6">
      <div className="flex items-center justify-between ">
        <HeadingSm className="font-semibold">{title}</HeadingSm>
        <IconButton size="2" intent="ghost" onClick={() => onClose()}>
          <CrossIcon />
          <VisuallyHidden>Close</VisuallyHidden>
        </IconButton>
      </div>
      <BodySm className="mt-2">{description}</BodySm>
      {children}
    </li>
  );
}
