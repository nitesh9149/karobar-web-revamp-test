import { AutoRenewIcon, TrashIcon, TrashIconRed } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/next-i18next";
import { cn } from "@/utils";
import Image from "next/image";
import React from "react";

const BusinessPhotoUpload = React.forwardRef(function ImageUpload(
  {
    className,
    value,
    onChange,
    removeFile,
    placeholder = "Choose File",
    ...props
  },
  ref,
) {
  const { t } = useTranslation();
  const [imgPreview, setImgPreview] = React.useState("");
  React.useEffect(() => {
    if (typeof value == "string") {
      setImgPreview(value);
      return;
    } else if (!value) {
      setImgPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(value);
    setImgPreview(objectUrl);

    // free memory when ever this component is unmounted
    return () => URL.revokeObjectURL(objectUrl);
  }, [value]);

  // Choose image after clicking upload box
  const onChooseFile = (e) => {
    e.preventDefault();
    document.getElementsByClassName("upload-input")[0].click();
  };
  // Remove uploaded image and file
  function removeImage() {
    setImgPreview("");
    removeFile();
  }
  return (
    <div className={cn("max-w-[500px] flex items-center gap-3", className)}>
      <div className="w-max relative flex items-center justify-center self-stretch p-1 overflow-hidden">
        <input
          ref={ref}
          key={imgPreview}
          onChange={onChange}
          className="upload-input hidden"
          accept="image/*"
          type="file"
          aria-label={placeholder}
          {...props}
        />
        {imgPreview ? (
          <figure className="w-[100px] h-[100px] relative aspect-square border border-soft rounded-4 overflow-hidden">
            <Image
              src={imgPreview}
              alt="image preview"
              fill
              className="object-cover"
            />
          </figure>
        ) : (
          <button
            type="button"
            onClick={onChooseFile}
            aria-label="business photo upload"
            className="material-symbols-outlined filled-icon flex items-center text-icon-icon justify-center cursor-pointer text-32 bg-tertiary w-[100px] h-[100px] rounded-4 outline-none focus-visible:ring-2  focus-visible:ring-offset-2 focus-visible:ring-focus  focus-visible:ring-offset-soft"
          >
            add_a_photo
          </button>
        )}
      </div>
      {imgPreview && (
        <div className="flex flex-col gap-y-2">
          <Button
            onClick={onChooseFile}
            className="border-soft"
            size="2"
            iconStart={AutoRenewIcon}
            intent="outline"
          >
            {t("change")}
          </Button>
          <Button
            onClick={removeImage}
            className="border-soft text-error"
            size="2"
            iconStart={TrashIconRed}
            intent="outline"
          >
            {t("delete")}
          </Button>
        </div>
      )}
    </div>
  );
});
export { BusinessPhotoUpload };
