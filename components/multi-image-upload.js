import Image from "next/image";
import React, { useCallback, useEffect, useState } from "react";
import { IconButton } from "./ui/icon-button";
import { cn } from "@/utils";
import { useImageDropzone } from "@/hooks/use-image-dropzone";
import FsLightbox from "fslightbox-react";
import { createPortal } from "react-dom";

// This component is used when you use image_1, image_2 and so on
// for initialization
const MultiImageUploadOnDeletionOrder = ({
  value,
  onChange,
  imageCount = 3,
  className = "",
  shouldRevokeURL = true,
  maxSize = 2097152,
  onOpen,
  onClose,
  disabled = false,
}) => {
  const [deletionOrderIdx, setDeletionOrderIdx] = useState([]);

  const onDrop = useCallback(
    (acceptedFiles) => {
      const filteredValues = value?.filter(Boolean);
      const remainingSlots = imageCount - filteredValues.length;

      if (!remainingSlots) return;
      const availableToUploadFiles = acceptedFiles.slice(0, remainingSlots);
      const copyFileArr = [...value];
      const copyDeletionOrderIdx = [...deletionOrderIdx];

      copyFileArr.forEach((file, idx) => {
        const firstDeletionOrderIdx = copyDeletionOrderIdx[0];
        if (!(firstDeletionOrderIdx != null) && file) return file;

        // when the code reaches this line,
        // then we will know that there is no file in that particular idx
        const firstFile = availableToUploadFiles[0];
        if (!firstFile) return null;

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
        availableToUploadFiles.splice(0, 1);
      });
      setDeletionOrderIdx(copyDeletionOrderIdx);
      onChange(copyFileArr);
    },
    [deletionOrderIdx, imageCount, onChange, value],
  );

  const { getRootProps, getInputProps, rootRef } = useImageDropzone({
    disabled,
    maxSize: maxSize,
    onDrop,
  });

  const [lightboxController, setLightboxController] = useState({
    toggler: false,
    slide: 1,
  });

  function openLightboxOnSlide(number) {
    setLightboxController({
      toggler: !lightboxController.toggler,
      slide: number,
    });
  }
  const images = value?.map((item) => item?.preview);

  //array might contain null values
  const validFilteredImages = images?.filter(
    (image) => image !== null && image !== undefined,
  );

  // useEffect(() => {
  //   if (shouldRevokeURL) {
  //     // Make sure to revoke the data uris to avoid memory leaks, will run on unmount
  //     return () => value.forEach((file) => URL.revokeObjectURL(file?.preview));
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, []);

  function handleDelete(id) {
    let imagesCopyArr = [...value];
    let tobeDeletedImageIndex = imagesCopyArr.findIndex(
      (file) => file?.id === id,
    );
    URL.revokeObjectURL(imagesCopyArr[tobeDeletedImageIndex]?.preview);
    imagesCopyArr[tobeDeletedImageIndex] = null;
    onChange(imagesCopyArr);
    rootRef.current?.focus();
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={cn("w-full justify-start flex gap-2.5 ", className)}
    >
      {!!value.length &&
        value.map((file, i) =>
          file ? (
            <figure
              key={file.id}
              onClick={() => openLightboxOnSlide(i + 1)}
              className="relative size-20 overflow-hidden rounded-3 border border-border"
            >
              <Image
                fill
                src={file.preview}
                alt={file?.name || "payment-image"}
                // onLoad={
                //   shouldRevokeURL
                //     ? () => URL.revokeObjectURL(file.preview)
                //     : null
                // }
                className="object-cover"
              />

              {!disabled && (
                <IconButton
                  size="1"
                  intent="ghost"
                  className="absolute w-3.5 h-3.5 top-1 right-1 rounded-full bg-"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeletionOrderIdx((prev) => [...prev, i]);
                    handleDelete(file.id);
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
              )}
            </figure>
          ) : null,
        )}

      {value.filter(Boolean)?.length < imageCount && !disabled && (
        <div
          aria-label="Upload Images"
          {...getRootProps()}
          className="size-20 bg-transparent active:bg-transparent hover:bg-transparent relative rounded-3 border border-border flex items-center justify-center !cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-focus focus-visible:ring-offset-soft"
        >
          <input {...getInputProps({ disabled })} />
          <span aria-hidden>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              fill="none"
              viewBox="0 0 32 32"
            >
              <path
                fill="#65636D"
                d="M26.666 9.334a1.29 1.29 0 01-.95-.383 1.29 1.29 0 01-.383-.95V6.667H24a1.29 1.29 0 01-.95-.383 1.29 1.29 0 01-.384-.95c0-.378.128-.694.384-.95a1.29 1.29 0 01.95-.383h1.333V2.667c0-.377.128-.694.383-.95a1.29 1.29 0 01.95-.383c.378 0 .695.128.95.383.256.256.384.573.384.95v1.334h1.333c.378 0 .695.127.95.383.256.256.383.572.383.95s-.127.694-.383.95a1.29 1.29 0 01-.95.383H28v1.334c0 .377-.128.694-.384.95a1.29 1.29 0 01-.95.383zm-12 14c1.667 0 3.084-.583 4.25-1.75 1.167-1.167 1.75-2.583 1.75-4.25 0-1.667-.583-3.083-1.75-4.25-1.166-1.167-2.583-1.75-4.25-1.75-1.666 0-3.083.583-4.25 1.75-1.166 1.167-1.75 2.583-1.75 4.25 0 1.667.584 3.083 1.75 4.25 1.167 1.167 2.584 1.75 4.25 1.75zm0-2.667c-.933 0-1.722-.322-2.366-.966-.645-.645-.967-1.434-.967-2.367s.322-1.722.967-2.367c.644-.644 1.433-.966 2.366-.966.934 0 1.723.322 2.367.966.644.645.967 1.434.967 2.367s-.323 1.722-.967 2.367c-.644.644-1.433.966-2.367.966zM4 28.001a2.568 2.568 0 01-1.884-.784 2.568 2.568 0 01-.783-1.883v-16c0-.733.261-1.361.783-1.883A2.568 2.568 0 014 6.667h4.2l1.666-1.8c.245-.266.54-.477.884-.633a2.603 2.603 0 011.083-.233h6.833c.378 0 .695.127.95.383.256.256.384.572.384.95v2c0 .556.194 1.028.583 1.417.389.389.861.583 1.417.583h.666v.667c0 .555.195 1.027.584 1.416.389.39.86.584 1.416.584h2c.378 0 .695.127.95.383.256.255.384.572.384.95v12c0 .733-.261 1.361-.784 1.883a2.568 2.568 0 01-1.883.784H4z"
              ></path>
            </svg>
          </span>
        </div>
      )}

      {!!images[0] &&
        createPortal(
          <FsLightbox
            type="image"
            onOpen={() => onOpen?.()}
            onClose={() => {
              onClose?.(true);
            }}
            toggler={lightboxController.toggler}
            sources={validFilteredImages}
            key={validFilteredImages}
            slide={lightboxController.slide}
          />,
          document.body,
        )}
    </div>
  );
};

// This component is used when you need to send deletedImagesId to back-end
const MultiImageUploadWithDeletedImagesId = ({
  value,
  onChange,
  imageCount = 3,
  className = "",
  onOpen,
  onClose,
  disabled = false,
}) => {
  const onDrop = useCallback(
    (acceptedFiles) => {
      const remainingSlots = imageCount - value.images.length;
      const allowedToUploadFiles = acceptedFiles.slice(0, remainingSlots);

      const filesWithPreviewAndIdAttached = allowedToUploadFiles.map((file) =>
        Object.assign(file, {
          id: crypto.randomUUID(),
          preview: URL.createObjectURL(file),
        }),
      );

      onChange({
        images: [...value.images, ...filesWithPreviewAndIdAttached],
        deletedImagesId: value.deletedImagesId,
      });
    },

    [imageCount, onChange, value],
  );

  const { getRootProps, getInputProps } = useImageDropzone({
    disabled,
    onDrop,
  });

  const [lightboxController, setLightboxController] = useState({
    toggler: false,
    slide: 1,
  });

  function openLightboxOnSlide(number) {
    setLightboxController({
      toggler: !lightboxController.toggler,
      slide: number,
    });
  }

  const images = value.images?.map((item) => item.image || item.preview);

  //array might contain null values
  const validFilteredImages = images.filter((image) => image !== null);

  return (
    <>
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn("w-full justify-start flex gap-2.5 ", className)}
      >
        {!!value.images.length &&
          value.images.map((file, idx) =>
            file ? (
              <figure
                key={file.uuid || file.id}
                onClick={() => openLightboxOnSlide(idx + 1)}
                className="relative size-20 overflow-hidden rounded-3 border border-border"
              >
                <Image
                  fill
                  src={file.image || file.preview}
                  alt={file?.name || "payment-image"}
                  className="object-cover"
                />

                {!disabled && (
                  <IconButton
                    size="1"
                    intent="ghost"
                    className="absolute w-3.5 h-3.5 top-1 right-1 rounded-full bg-"
                    onClick={(e) => {
                      e.stopPropagation();

                      const filteredImages = value.images.filter(
                        (image) =>
                          image.id !== file.id || image.uuid !== file.uuid,
                      );

                      const newDeletedImagesId = [...value.deletedImagesId];

                      if (file.uuid) {
                        newDeletedImagesId.push(file.uuid);
                      }

                      onChange({
                        images: filteredImages,
                        deletedImagesId: newDeletedImagesId,
                      });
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
                )}
              </figure>
            ) : null,
          )}

        {value.images?.length < imageCount && !disabled && (
          <div
            aria-label="Upload Images"
            {...getRootProps()}
            className="size-20 bg-transparent active:bg-transparent hover:bg-transparent relative rounded-3 border border-border flex items-center justify-center !cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-focus focus-visible:ring-offset-soft"
          >
            <input {...getInputProps({ disabled })} />
            <span aria-hidden>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                fill="none"
                viewBox="0 0 32 32"
              >
                <path
                  fill="#65636D"
                  d="M26.666 9.334a1.29 1.29 0 01-.95-.383 1.29 1.29 0 01-.383-.95V6.667H24a1.29 1.29 0 01-.95-.383 1.29 1.29 0 01-.384-.95c0-.378.128-.694.384-.95a1.29 1.29 0 01.95-.383h1.333V2.667c0-.377.128-.694.383-.95a1.29 1.29 0 01.95-.383c.378 0 .695.128.95.383.256.256.384.573.384.95v1.334h1.333c.378 0 .695.127.95.383.256.256.383.572.383.95s-.127.694-.383.95a1.29 1.29 0 01-.95.383H28v1.334c0 .377-.128.694-.384.95a1.29 1.29 0 01-.95.383zm-12 14c1.667 0 3.084-.583 4.25-1.75 1.167-1.167 1.75-2.583 1.75-4.25 0-1.667-.583-3.083-1.75-4.25-1.166-1.167-2.583-1.75-4.25-1.75-1.666 0-3.083.583-4.25 1.75-1.166 1.167-1.75 2.583-1.75 4.25 0 1.667.584 3.083 1.75 4.25 1.167 1.167 2.584 1.75 4.25 1.75zm0-2.667c-.933 0-1.722-.322-2.366-.966-.645-.645-.967-1.434-.967-2.367s.322-1.722.967-2.367c.644-.644 1.433-.966 2.366-.966.934 0 1.723.322 2.367.966.644.645.967 1.434.967 2.367s-.323 1.722-.967 2.367c-.644.644-1.433.966-2.367.966zM4 28.001a2.568 2.568 0 01-1.884-.784 2.568 2.568 0 01-.783-1.883v-16c0-.733.261-1.361.783-1.883A2.568 2.568 0 014 6.667h4.2l1.666-1.8c.245-.266.54-.477.884-.633a2.603 2.603 0 011.083-.233h6.833c.378 0 .695.127.95.383.256.256.384.572.384.95v2c0 .556.194 1.028.583 1.417.389.389.861.583 1.417.583h.666v.667c0 .555.195 1.027.584 1.416.389.39.86.584 1.416.584h2c.378 0 .695.127.95.383.256.255.384.572.384.95v12c0 .733-.261 1.361-.784 1.883a2.568 2.568 0 01-1.883.784H4z"
                ></path>
              </svg>
            </span>
          </div>
        )}

        {!!images[0] &&
          createPortal(
            <FsLightbox
              type="image"
              onOpen={() => onOpen?.()}
              onClose={() => onClose?.(true)}
              toggler={lightboxController.toggler}
              sources={validFilteredImages}
              key={validFilteredImages}
              slide={lightboxController.slide}
            />,
            document.body,
          )}
      </div>
    </>
  );
};

export { MultiImageUploadOnDeletionOrder, MultiImageUploadWithDeletedImagesId };
