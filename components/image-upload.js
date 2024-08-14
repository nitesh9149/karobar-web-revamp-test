import Image from "next/image";
import { useCallback } from "react";
import { useDropzone, ErrorCode } from "react-dropzone";
import { Button } from "./ui/button";
import { cn } from "@/utils";
import { TrashIcon } from "./icons";
import { toast } from "@/hooks/use-toast";

const ImageUpload = ({
  className,
  btnClassName,
  value,
  onChange,
  placeholderSource = "/img/avatar.png",
}) => {
  const onDrop = useCallback(
    (acceptedFiles, fileRejections) => {
      if (fileRejections.length > 0) {
        const error = fileRejections[0].errors[0];

        let message;
        if (error.code === ErrorCode.FileInvalidType) {
          message = "Please upload jpg, jpeg or png image only";
        } else if (error.code === ErrorCode.FileTooLarge) {
          message = "Uploaded image should be less than 2 MB";
        }

        toast({
          intent: "destructiveOutline",
          title: message,
        });
      } else {
        const file = acceptedFiles[0];
        const uploadedFile = Object.assign(file, {
          key: `${file.name}-${Date.now()}`,
          preview: URL.createObjectURL(file),
        });
        onChange(uploadedFile);
      }
    },
    [onChange]
  );

  const { getRootProps, getInputProps, open } = useDropzone({
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpeg"],
      "image/jpg": [".jpg"],
    },
    multiple: false,
    maxSize: 2097152,
    maxFiles: 1,
    onDrop,
  });

  const image =
    typeof value === "string" && value !== "" ? value : value?.preview;

  return (
    <div className="items-center flex flex-col gap-3">
      <div
        {...getRootProps()}
        className={cn(
          "w-[110px] cursor-pointer flex flex-col items-center gap-3 rounded-4 focus:ring-2 focus:ring-offset-2 focus:ring-focus focus:ring-offset-soft outline-none",
          className
        )}
      >
        <input {...getInputProps()} />
        <figure className="group relative w-full aspect-square rounded-4 overflow-hidden">
          <Image
            fill
            className="object-cover"
            alt={`preview of ${value?.name}`}
            src={image || placeholderSource}
          />

          {image && (
            <div className="gap-2 text-primary-on-bg-fill flex flex-col items-center justify-center transition-opacity duration-200 group-hover:opacity-100 opacity-0 absolute inset-0 bg-[#000000B2]">
              <span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="none"
                  className="text-icon-primary-on-bg-fill"
                  viewBox="0 0 20 20"
                >
                  <g>
                    <path
                      fill="currentColor"
                      d="M5 10.042c0 .222.015.44.042.656.028.215.077.427.146.635.07.236.063.462-.02.677a.83.83 0 01-.438.47.754.754 0 01-.656.03.722.722 0 01-.428-.49 5.303 5.303 0 01-.24-.978 6.922 6.922 0 01-.072-1c0-1.861.646-3.445 1.937-4.75 1.292-1.306 2.869-1.959 4.73-1.959h.146l-.75-.75A.79.79 0 019.166 2a.79.79 0 01.23-.583.79.79 0 01.583-.23.79.79 0 01.583.23l2.167 2.166a.8.8 0 01.25.584.8.8 0 01-.25.583l-2.167 2.167a.79.79 0 01-.583.229.79.79 0 01-.584-.23.79.79 0 01-.229-.583.79.79 0 01.23-.583l.75-.75H10c-1.39 0-2.57.49-3.542 1.469-.972.979-1.458 2.17-1.458 3.573zm10-.084a5.12 5.12 0 00-.041-.656 3.373 3.373 0 00-.146-.635 1.026 1.026 0 01.021-.677.83.83 0 01.438-.47.754.754 0 01.656-.03c.215.09.357.253.427.49.11.319.19.645.24.978.048.334.072.667.072 1 0 1.861-.646 3.445-1.937 4.75-1.292 1.306-2.868 1.959-4.73 1.959h-.145l.75.75a.79.79 0 01.229.583.79.79 0 01-.23.583.79.79 0 01-.582.23.79.79 0 01-.584-.23l-2.167-2.166a.8.8 0 01-.25-.584.8.8 0 01.25-.583l2.167-2.167a.79.79 0 01.583-.229.79.79 0 01.584.23.79.79 0 01.229.583.79.79 0 01-.23.583l-.75.75h.147c1.389 0 2.57-.49 3.541-1.469.973-.979 1.459-2.17 1.459-3.573z"
                    ></path>
                  </g>
                </svg>
              </span>
              <span>Change</span>
            </div>
          )}
        </figure>
      </div>

      <Button
        size="2"
        intent="none"
        iconStart={image ? TrashIcon : null}
        onClick={() => {
          if (image) {
            onChange(null);
          } else {
            open();
          }
        }}
        className={cn(
          "rounded-4 border text-14 border-border bg-background cursor-pointer w-full px-0",
          image ? "text-error" : "text-default",
          btnClassName
        )}
      >
        {image ? "Remove" : "Upload Photo"}
      </Button>
    </div>
  );
};

export { ImageUpload };
