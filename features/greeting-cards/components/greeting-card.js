import { BodyMd, HeadingXl } from "@/components/ui/typography";
import { REGION } from "@/config/region";
import { bypassCORS } from "@/utils";
import Image from "next/image";
import React, { useEffect, useState } from "react";

const GreetingCard = React.forwardRef(
  ({ frameNumber, hideKarobarLogo, image, formValues, color }, ref) => {
    const [imgPreview, setImgPreview] = useState("");

    useEffect(() => {
      if (typeof formValues?.businessImage == "string") {
        bypassCORS(formValues?.businessImage);
        setImgPreview(formValues?.businessImage);
        return;
      } else if (!formValues?.businessImage) {
        setImgPreview("");
        return;
      }

      const objectUrl = URL.createObjectURL(formValues?.businessImage);
      setImgPreview(objectUrl);

      // free memory when ever this component is unmounted
      return () => URL.revokeObjectURL(objectUrl);
    }, [formValues?.businessImage]);

    useEffect(() => {
      if (image) {
        bypassCORS(image);
      }
    }, [image]);

    const isEmptyData =
      !formValues.businessName &&
      !formValues.contactNumber &&
      !formValues.businessAddress;

    const hexColorPattern =
      /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/;
    color = hexColorPattern.test(color) ? color : "#3ab98d";
    return (
      <figure
        ref={ref}
        className="relative w-full sm:w-[500px] shrink-0 aspect-[23/25] overflow-hidden rounded-4"
      >
        <div className="absolute w-full top-0 flex justify-between items-start z-10 py-3 px-3">
          {imgPreview ? (
            <img
              className="w-[85px] h-auto"
              alt="Business Logo"
              src={imgPreview}
            />
          ) : (
            <div className="w-[100px] h-[70px]"></div>
          )}
          {!hideKarobarLogo && (
            <figure className="relative w-[120px] h-[33px]">
              <Image
                alt="Logo for karobar"
                fill
                quality={1}
                className="object-contain"
                src={REGION.logo.light}
              />
            </figure>
          )}
        </div>
        <img className="object-cover w-full h-full" src={image} />
        {frameNumber == 2 && (
          <div className="absolute bottom-0 w-full text-center">
            <HeadingXl style={{ color: color }} className="pb-4 text-18">
              {formValues?.businessName}
            </HeadingXl>
            {(formValues?.contactNumber || formValues?.businessAddress) && (
              <div
                className="flex justify-between items-center text-white py-[8px] px-2 sm:px-[33px]"
                style={{ backgroundColor: color }}
              >
                {formValues?.contactNumber && (
                  <div className="flex justify-center items-center gap-x-1">
                    <span className="material-symbols-outlined text-14 sm:text-16">
                      call
                    </span>
                    <BodyMd className="text-white max-[600px]:text-14">
                      {formValues?.contactNumber}
                    </BodyMd>
                  </div>
                )}
                {formValues?.businessAddress && (
                  <div className="flex justify-center items-center gap-x-1">
                    <span className="material-symbols-outlined text-14 sm:text-16">
                      location_on
                    </span>
                    <BodyMd className="text-white max-[600px]:text-14">
                      {formValues?.businessAddress}
                    </BodyMd>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {frameNumber == 3 && (
          <div className="absolute bottom-0 w-full">
            {!isEmptyData && (
              <div
                className="text-white py-[8px] px-3 sm:px-[25px] flex flex-col"
                style={{ backgroundColor: color }}
              >
                <HeadingXl className="text-white text-18">
                  {formValues?.businessName}
                </HeadingXl>
                <div className="flex items-center gap-x-1">
                  {formValues?.businessAddress && (
                    <BodyMd className="text-white max-[600px]:text-14">
                      {formValues?.businessAddress}
                    </BodyMd>
                  )}

                  {formValues?.businessAddress && formValues?.contactNumber && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      fill="currentColor"
                      viewBox="0 0 16 16"
                    >
                      <path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3" />
                    </svg>
                  )}
                  {formValues?.contactNumber && (
                    <BodyMd className="text-white max-[600px]:text-14">
                      {formValues?.contactNumber}
                    </BodyMd>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        {frameNumber == 4 && (
          <div className="absolute bottom-0 w-full text-center">
            <HeadingXl style={{ color: color }} className="pb-4 text-18">
              {formValues?.businessName}
            </HeadingXl>
            {(formValues?.contactNumber || formValues?.businessAddress) && (
              <div className="flex justify-between items-center text-white py-[8px] px-2 sm:px-[33px]">
                {formValues?.contactNumber && (
                  <div className="flex justify-center items-center gap-x-1">
                    <span
                      style={{ color: color }}
                      className="material-symbols-outlined text-14 sm:text-16"
                    >
                      call
                    </span>
                    <BodyMd className="text-black max-[600px]:text-14">
                      {formValues?.contactNumber}
                    </BodyMd>
                  </div>
                )}
                {formValues?.businessAddress && (
                  <div className="flex justify-center items-center gap-x-1">
                    <span
                      style={{ color: color }}
                      className="material-symbols-outlined text-14 sm:text-16"
                    >
                      location_on
                    </span>
                    <BodyMd className="text-black max-[600px]:text-14">
                      {formValues?.businessAddress}
                    </BodyMd>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </figure>
    );
  },
);

GreetingCard.displayName = "GreetingCard";

export { GreetingCard };
