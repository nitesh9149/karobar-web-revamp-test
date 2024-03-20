"use client";
import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";

const UseFileUpload = ({ maxFiles = 3, onChange }) => {
  const [files, setFiles] = useState([]);
  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      "image/*": [],
    },
    maxSize: 1024 * 1024 * 5,
    maxFiles,
    onDrop: (acceptedFiles) => {
      const remainingSlots = imageCount - value.length;
      // Take only the allowed number of files from the dropped files
      const filesToUpload = acceptedFiles.slice(0, remainingSlots);
      const files = filesToUpload.map((file) =>
        Object.assign(file, {
          key: `${file.name}-${Date.now()}`,
          preview: URL.createObjectURL(file),
        })
      );
      setFiles([...files, files]);
      onChange(files);
    },
  });

  //run only when component unmounts
  useEffect(() => {
    // Make sure to revoke the data uris to avoid memory leaks, will run on unmount
    return () => files.forEach((file) => URL.revokeObjectURL(file.preview));
  }, []);

  return { getRootProps, getInputProps, files };
};

export { UseFileUpload };
