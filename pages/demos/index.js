import { Form, FormField, FormItem } from "@/components/ui/form";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { IconButton } from "@/components/ui/icon-button";

export default function DemoPage() {
  const form = useForm({
    defaultValues: {
      images: new Array(5).fill(null),
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <section>
      <Form>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            name="images"
            control={form.control}
            render={({ field: { value, onChange } }) => (
              <FormItem>
                <MultiImageUpload
                  imageCount={5}
                  value={value}
                  onChange={onChange}
                />
              </FormItem>
            )}
          />

          <Button size="2" type="submit">
            Submit
          </Button>
        </form>
      </Form>
    </section>
  );
}

const MultiImageUpload = ({ value, onChange, imageCount = 5 }) => {
  const [deletionOrderIdx, setDeletionOrderIdx] = useState([]);
  console.log({ deletionOrderIdx });

  const onDrop = useCallback(
    (acceptedFiles) => {
      const filteredValues = value.filter(Boolean);
      const remainingSlots = imageCount - filteredValues.length;

      if (!remainingSlots) return;

      const availableToUploadFiles = acceptedFiles.slice(0, remainingSlots);

      const copyFileArr = [...value];
      const copyDeletionOrderIdx = [...deletionOrderIdx];

      console.log(availableToUploadFiles, remainingSlots);

      copyFileArr.forEach((file, idx) => {
        const firstDeletionOrderIdx = copyDeletionOrderIdx[0];
        if (!(firstDeletionOrderIdx != null) && file) return file;

        // when the code reaches this line,
        // then we will know that there is no file in that particular idx
        const firstFile = availableToUploadFiles[0];
        console.log({ firstFile });
        if (!firstFile) return null;

        console.log(firstFile, firstDeletionOrderIdx, copyDeletionOrderIdx);

        const fileWithPreviewAndIdAttached = Object.assign(firstFile, {
          id: crypto.randomUUID(),
          preview: URL.createObjectURL(firstFile),
        });

        if (firstDeletionOrderIdx != null) {
          copyFileArr[firstDeletionOrderIdx] = fileWithPreviewAndIdAttached;
          copyDeletionOrderIdx.splice(0, 1);
        } else {
          copyFileArr[idx] = fileWithPreviewAndIdAttached;
        }
        // Now we need to remove the file that we have upload from the availableToUploadFilesArr
        console.log("before splicing", availableToUploadFiles);
        availableToUploadFiles.splice(0, 1);
        console.log("after splicing", availableToUploadFiles);
      });

      console.log({ copyFileArr, copyDeletionOrderIdx });
      setDeletionOrderIdx(copyDeletionOrderIdx);
      onChange(copyFileArr);
    },
    [deletionOrderIdx, imageCount, onChange, value]
  );

  useEffect(() => {
    return () =>
      value
        .filter(Boolean)
        .forEach((file) => URL.revokeObjectURL(file.preview));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleDelete(id) {
    let imagesCopyArr = [...value];
    let tobeDeletedImageIndex = imagesCopyArr.findIndex(
      (file) => file?.id === id
    );
    URL.revokeObjectURL(imagesCopyArr[tobeDeletedImageIndex]?.preview);
    imagesCopyArr[tobeDeletedImageIndex] = null;
    onChange(imagesCopyArr);
    rootRef.current?.focus();
  }

  const { rootRef, getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
  });
  return (
    <div>
      {value.filter(Boolean)?.length < imageCount && (
        <div {...getRootProps()}>
          <input {...getInputProps()} />
          {isDragActive ? (
            <p>Drop the files here ...</p>
          ) : (
            <p>
              Drag &apo;n&apos; drop some files here, or click to select files
            </p>
          )}
        </div>
      )}

      <div className="flex gap-x-2.5">
        {value.map((obj, i) =>
          obj ? (
            <figure
              key={obj.id}
              className="w-20 overflow-hidden border border-border h-20 rounded-4 relative"
            >
              <Image
                fill
                className="w-full h-full object-cover"
                src={obj.preview}
                alt="demo"
              />
              <IconButton
                label="delete image"
                aria-description={`delete expense image on position ${i + 1}`}
                size="1"
                intent="ghost"
                className="absolute w-3.5 h-3.5 top-1 right-1 rounded-full bg-"
                onClick={(e) => {
                  e.stopPropagation();
                  setDeletionOrderIdx((prev) => [...prev, i]);
                  handleDelete(obj.id);
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  fill="none"
                  viewBox="0 0 15 15"
                >
                  <rect
                    width="14.629"
                    height="14.553"
                    x="0.371"
                    fill="#EAEBF0"
                    rx="7.276"
                  ></rect>
                  <path
                    fill="#151B28"
                    d="M9.61 5.35a.45.45 0 010 .641L8.327 7.274 9.603 8.55a.452.452 0 01-.322.774.446.446 0 01-.32-.131L7.683 7.917 6.401 9.2a.45.45 0 01-.641 0 .456.456 0 01-.132-.319c0-.119.049-.235.134-.32l1.283-1.283-1.276-1.276a.446.446 0 01-.13-.321.45.45 0 01.452-.453.446.446 0 01.32.13l1.277 1.277L8.97 5.352a.457.457 0 01.32-.134c.122 0 .235.047.32.132z"
                  ></path>
                </svg>
              </IconButton>
            </figure>
          ) : null
        )}
      </div>
    </div>
  );
};
