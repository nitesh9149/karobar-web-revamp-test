"use client";
import { UseFileUpload } from "@/hooks/use-file-upload";
import Image from "next/image";

export const ImageUploadDropzone = ({
  placeholderSource = "/img/avatar.png",
}) => {
  const { getRootProps, getInputProps, files } = UseFileUpload({
    fileLimit: 2,
  });

  return (
    <div
      className="w-[110px] flex flex-col items-center gap-3"
      {...getRootProps()}
    >
      <input {...getInputProps()} />
      {files.map((file) => (
        <figure
          key={file.name}
          className="relative overflow-hidden rounded-4 w-[110px] aspect-square"
        >
          <Image
            className="object-cover"
            src={file.preview || placeholderSource}
            alt={file.name}
            fill
            onLoad={() => {
              URL.revokeObjectURL(file.preview);
            }}
          />
        </figure>
      ))}
      <div className="px-2.5 border border-border font-medium text-14 py-2 rounded-4 cursor-pointer">
        <span>Upload File</span>
      </div>
    </div>
  );
};
