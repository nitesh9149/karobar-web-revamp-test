import React, { useEffect, useRef, useState } from "react";
import { AutoRenewIcon, SignatureIcon, TrashIcon } from "../../icons";
import { IconButton } from "../../ui/icon-button";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { HeadingSm } from "@/components/ui/typography";

export const AuthorizedSignature = ({
  placeholder,
  value,
  onRemove,
  ...props
}) => {
  const inputRef = useRef(null);
  const [signaturePreview, setSignaturePreview] = useState("");
  useEffect(() => {
    if (!value) {
      setSignaturePreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(value);
    setSignaturePreview(objectUrl);

    // free memory when ever this component is unmounted
    return () => URL.revokeObjectURL(objectUrl);
  }, [value]);

  const handleKeyPress = (e) => {
    e.preventDefault();
    if (e.key === "Enter") {
      inputRef.current?.click();
    }
  };

  return (
    <div className="relative rounded-5 border border-dashed border-border bg-background w-full sm:w-[400px] aspect-video lg:aspect-[2.66] overflow-hidden">
      <input
        ref={inputRef}
        {...props}
        tabIndex="-1"
        aria-hidden
        className="w-full h-full absolute opacity-0"
        type="file"
        aria-label="upload signature"
      />
      {!signaturePreview ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3">
          <span aria-hidden>
            <SignatureIcon />
          </span>
          <HeadingSm className="font-normal">
            Click to upload your signature
          </HeadingSm>
        </div>
      ) : (
        <div className="w-full h-full flex flex-col gap-3 p-3 ">
          <div className="w-full flex gap-1 justify-end items-center z-10">
            <IconButton
              intent="ghost"
              className="text-icon-error hover:text-icon-error"
              label="remove signature"
              size="1"
              onClick={() => onRemove("")}
            >
              <TrashIcon />
            </IconButton>
            <IconButton
              intent="ghost"
              size="1"
              label="change signature"
              aria-description="Re-Upload Your Signature"
              onClick={() => inputRef.current?.click()}
              onKeyPress={handleKeyPress}
            >
              <AutoRenewIcon />
            </IconButton>
          </div>
          <Button
            onKeyPress={handleKeyPress}
            onClick={() => inputRef.current?.click()}
            aria-label="Upload Signature"
            className="relative rounded-4 overflow-hidden w-full h-full bg-transparent active:bg-transparent hover:bg-transparent !cursor-pointer"
          >
            <Image
              src={signaturePreview || "/img/avatar.png"}
              alt="image preview"
              fill
              className="object-cover"
            />
          </Button>
        </div>
      )}
    </div>
  );
};
