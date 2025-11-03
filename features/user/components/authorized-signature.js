import { AutoRenewIcon, SignatureIcon, TrashIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import Image from "next/image";
import { HeadingSm } from "@/components/ui/typography";
import { cn } from "@/utils";
import { useCallback } from "react";
import { useImageDropzone } from "@/hooks/use-image-dropzone";
import { useTranslation } from "next-i18next";

export const AuthorizedSignature = ({ onChange, value, onRemove }) => {
  const { t } = useTranslation();
  const onDrop = useCallback(
    (acceptedFiles) => {
      const file = acceptedFiles[0];
      const uploadedFile = Object.assign(file, {
        key: `${file.name}-${Date.now()}`,
        preview: URL.createObjectURL(file),
      });
      onChange(uploadedFile);
    },
    [onChange],
  );

  const { getRootProps, getInputProps, inputRef, rootRef } = useImageDropzone({
    multiple: false,
    maxSize: 1024 * 1024 * 5,
    maxFiles: 1,
    onDrop,
  });

  const handleRemoveImage = (e) => {
    e.stopPropagation();
    onRemove("");
    rootRef.current?.focus();
  };

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative rounded-5 py-0 border border-dashed border-border bg-background w-full sm:w-[390px] aspect-[2.6] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-focus focus-visible:ring-offset-soft outline-none",
        value?.preview && "aspect-[1.89] bg-white",
      )}
    >
      <input {...getInputProps()} />
      {!value?.preview ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3">
          <span aria-hidden>
            <SignatureIcon />
          </span>
          <HeadingSm className="font-normal">
            {t("clickToUploadYourSignature")}
          </HeadingSm>
        </div>
      ) : (
        <div className="w-full h-full flex flex-col gap-3 p-3">
          <div className="w-full flex gap-1 justify-end items-center z-10">
            <IconButton
              intent="ghost"
              className="text-icon-error hover:text-icon-error hover:bg-[rgba(26,2,62,.08)] focus:ring-offset-[#e4faef] focus:ring-[rgba(0,151,111,.66)]"
              label="remove signature"
              size="2"
              onClick={handleRemoveImage}
              onKeyPress={handleRemoveImage}
            >
              <TrashIcon />
            </IconButton>
            <IconButton
              intent="ghost"
              className="text-[#65636d] hover:text-[#211f26] hover:bg-[rgba(26,2,62,.08)] focus:ring-offset-[#e4faef] focus:ring-[rgba(0,151,111,.66)]"
              size="2"
              label="change signature"
              aria-description="Re-Upload Your Signature"
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
            >
              <AutoRenewIcon />
            </IconButton>
          </div>
          <figure className="relative overflow-hidden w-full aspect-[2.7]">
            <Image
              src={value.preview || "/img/avatar.png"}
              alt="image preview"
              fill
              onLoad={() => URL.revokeObjectURL(value.preview)}
              className="object-contain"
            />
          </figure>
        </div>
      )}
    </div>
  );
};
