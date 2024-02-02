import React from "react";
import { MenuIcon, SignatureIcon } from "../icons";
import { IconButton } from "../ui/icon-button";

const AuthorizedSignature = () => {
  return (
    <div className="relative flex flex-col items-center justify-center gap-3 rounded-5 border border-dashed border-border bg-background w-2/5 lg:w-[400px] aspect-[2.66]">
      <span>
        <SignatureIcon />
      </span>
      <span>Click to upload your signature</span>
      <div className="absolute top-3 right-3 flex gap-1">
        <IconButton size="small" label="remove signature">
          <MenuIcon />
        </IconButton>
        <IconButton size="small" label="change signature">
          <MenuIcon />
        </IconButton>
      </div>
    </div>
  );
};

export default AuthorizedSignature;
