import React from "react";
import { Button } from "./ui/button";
import { PlayIcon } from "./icons";

export const WatchVideoButton = ({ ...props }) => {
  return (
    <Button intent="outline" size="2" {...props}>
      <span aria-hidden className="text-icon-primary">
        <PlayIcon />
      </span>
      Watch Video
    </Button>
  );
};
