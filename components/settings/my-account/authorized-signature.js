import React, { useEffect, useRef, useState } from "react";
import { AutoRenewIcon, SignatureIcon, TrashIcon } from "../../icons";
import { IconButton } from "../../ui/icon-button";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { HeadingSm } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { useDropzone } from "react-dropzone";

export const AuthorizedSignature = ({ onChange, value, onRemove }) => {
  const [signaturePreview, setSignaturePreview] = useState("");

  const { getRootProps, getInputProps } = useDropzone({
    accept: "image/*",
    multiple: false,
    maxSize: 1024 * 1024 * 5,
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      console.log("acc", acceptedFiles);
      onChange(acceptedFiles[0]);
    },
  });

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

  const handleRemoveImage = (e) => {
    e.stopPropagation();
    onRemove("");
  };

  return (
    <div
      {...getRootProps({
        role: "button",
        "aria-label": "Upload Signature",
      })}
      className={cn(
        "relative rounded-5 py-0 border border-dashed border-border bg-background w-full sm:w-[390px] aspect-[2.6] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-focus focus-visible:ring-offset-soft outline-none",
        signaturePreview && "aspect-[1.89]"
      )}
    >
      <input {...getInputProps()} />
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
        <div className="w-full h-full flex flex-col gap-3 p-3">
          <div className="w-full flex gap-1 justify-end items-center z-10">
            <IconButton
              intent="ghost"
              className="text-icon-error hover:text-icon-error"
              label="remove signature"
              size="2"
              onClick={handleRemoveImage}
              onKeyPress={handleRemoveImage}
            >
              <TrashIcon />
            </IconButton>
            <IconButton
              intent="ghost"
              size="2"
              label="change signature"
              aria-description="Re-Upload Your Signature"
              onClick={(e) => {
                e.stopPropagation();
                // inputRef.current?.click();
              }}
            >
              <AutoRenewIcon />
            </IconButton>
          </div>
          <figure className="relative overflow-hidden w-full aspect-[2.7]">
            <Image
              src={signaturePreview || "/img/avatar.png"}
              alt="image preview"
              fill
              className="object-cover"
            />
          </figure>
        </div>
      )}
    </div>
  );
};
