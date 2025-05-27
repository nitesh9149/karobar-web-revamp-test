import { useCallback } from "react";
import { useToast } from "./use-toast";
import {
  DropEvent,
  DropzoneOptions,
  ErrorCode,
  FileRejection,
  useDropzone,
} from "react-dropzone";

function useImageDropzone({
  onDrop,
  maxSize = 2097152,
  ...options
}: DropzoneOptions) {
  const { toast } = useToast();

  const onImageDrop = useCallback(
    (
      acceptedFiles: File[],
      fileRejections: FileRejection[],
      event: DropEvent,
    ) => {
      fileRejections.forEach((rejection) => {
        if (
          rejection.errors.some((e) => e.code === ErrorCode.FileInvalidType)
        ) {
          toast({
            intent: "destructiveOutline",
            title: "Please upload jpg, jpeg or png image only",
          });
        } else if (
          rejection.errors.some((e) => e.code === ErrorCode.FileTooLarge)
        ) {
          toast({
            intent: "destructiveOutline",
            title: `Uploaded image should be less than ${
              maxSize > 2097152 ? "5" : "2"
            } MB`,
          });
        }
      });

      // Check if any file has a name longer than 200 characters
      const hasLongNameFile = acceptedFiles.some(
        (file) => file.name.length > 100,
      );

      if (hasLongNameFile) {
        toast({
          intent: "destructiveOutline",
          title:
            "One or more files have names that are too long. Please use names with 100 characters or fewer.",
        });
        return;
      }

      onDrop(acceptedFiles, fileRejections, event);
    },
    [onDrop, toast, maxSize],
  );

  return useDropzone({
    onDrop: onImageDrop,
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpeg"],
      "image/jpg": [".jpg"],
    },
    maxSize: maxSize,
    ...options,
  });
}

export { useImageDropzone };
