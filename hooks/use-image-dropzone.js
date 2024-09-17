import { useCallback } from "react";
import { useToast } from "./use-toast";
import { ErrorCode, useDropzone } from "react-dropzone";

function useImageDropzone({ onDrop, ...options }) {
  const { toast } = useToast();

  const onImageDrop = useCallback(
    (acceptedFiles, fileRejections, ...args) => {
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
            title: "Uploaded image should be less than 5 MB",
          });
        }
      });

      // Check if any file has a name longer than 200 characters
      const hasLongNameFile = acceptedFiles.some(
        (file) => file.name.length > 200
      );

      if (hasLongNameFile) {
        toast({
          intent: "destructiveOutline",
          title:
            "One or more files have names that are too long. Please use names with 200 characters or fewer.",
        });
        return; // Skip all files
      }

      onDrop(acceptedFiles, fileRejections, ...args);
    },
    [onDrop, toast]
  );

  return useDropzone({
    onDrop: onImageDrop,
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpeg"],
      "image/jpg": [".jpg"],
    },
    maxSize: 5242880,
    ...options,
  });
}

export { useImageDropzone };
