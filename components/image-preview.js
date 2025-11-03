import { cn } from "@/utils";
import FsLightbox from "fslightbox-react";
import Image from "next/image";
import React, { useState } from "react";
import { createPortal } from "react-dom";

const ImagePreview = ({ src = [], children, className }) => {
  const [toggler, setToggler] = useState(false);
  return (
    <>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setToggler(!toggler);
        }}
        className={className}
      >
        {children}
      </div>
      {!!src[0] &&
        createPortal(
          <FsLightbox types={["image"]} toggler={toggler} sources={src} />,
          document.body,
        )}
    </>
  );
};

function ImageGridWithPreviews({
  noOfPreviews = 3,
  images,
  className,
  onOpen,
  onClose,
  imageClassName,
  ...props
}) {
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
  //array might contain null values
  const validFilteredImages = images.filter((image) => image !== null);

  const totalImagesLeftAfterPreviews =
    validFilteredImages.length - noOfPreviews;
  const previewImages = validFilteredImages.slice(0, noOfPreviews);

  if (validFilteredImages?.length === 0) return null;

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <div className={cn("flex gap-1 ", className)} {...props}>
        {previewImages.map((image, idx) => (
          <figure
            key={idx}
            onClick={() => openLightboxOnSlide(idx + 1)}
            className={cn(
              "cursor-pointer relative w-6 h-6 rounded-1 overflow-hidden",
              imageClassName,
            )}
          >
            <Image
              alt={`image_${idx + 1}`}
              fill
              className="object-cover"
              src={image}
            />
          </figure>
        ))}

        {totalImagesLeftAfterPreviews > 0 && (
          <div className="bg-surface flex items-center justify-center w-6 h-6 rounded-1">
            <p className="font-medium text-12 text-default">
              +{totalImagesLeftAfterPreviews}
            </p>
          </div>
        )}
      </div>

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
  );
}

export { ImagePreview, ImageGridWithPreviews };
