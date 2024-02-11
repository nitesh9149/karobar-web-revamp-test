import React, { useEffect, useRef, useState } from "react";
import { AutoRenewIcon, SignatureIcon, TrashIcon } from "../../icons";
import { IconButton } from "../../ui/icon-button";
import Image from "next/image";

export const AuthorizedSignature = React.forwardRef(
  function AuthorizedSignature(
    { placeholder, value, onRemove, ...props },
    ref
  ) {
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

    return (
      <div className="relative rounded-5 border border-dashed border-border bg-background w-3/5 lg:w-[400px] aspect-video lg:aspect-[2.66] overflow-hidden">
        <input
          ref={inputRef}
          {...props}
          className="w-full h-full absolute opacity-0"
          type="file"
          aria-label="upload signature"
        />
        {!signaturePreview ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3">
            <span>
              <SignatureIcon />
            </span>
            <span>Click to upload your signature</span>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col gap-3 p-3 ">
            <div className="w-full flex gap-1 justify-end items-center overflow-hidden z-10">
              <IconButton
                className="rounded-4 size-9 bg-transparent hover:bg-transparent active:bg-transparent text-icon-error"
                label="remove signature"
                onClick={() => onRemove("")}
              >
                <TrashIcon />
              </IconButton>
              <IconButton
                className="rounded-4 size-9 bg-transparent text-default hover:bg-transparent active:bg-transparent"
                label="change signature"
                onClick={() => inputRef.current?.click()}
              >
                <AutoRenewIcon />
              </IconButton>
            </div>
            <div className="overflow-hidden w-full h-full">
              <figure className="relative w-full h-full rounded-4 overflow-hidden">
                <Image
                  src={signaturePreview || "/img/avatar.png"}
                  alt="image preview"
                  fill
                  className="object-cover"
                />
              </figure>
            </div>
          </div>
        )}
      </div>
    );
  }
);
