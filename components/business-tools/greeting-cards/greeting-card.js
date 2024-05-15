import { BodyMd, HeadingXl } from "@/components/ui/typography";
import { REGION } from "@/config/region";
import Image from "next/image";
import React, { useEffect, useState } from "react";
const GreetingCard = React.forwardRef(
  ({ frameNumber, hideKarobarLogo, image, formValues, color }, ref) => {
    const [imgPreview, setImgPreview] = useState("");
    useEffect(() => {
      if (typeof formValues?.businessImage == "string") {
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
    return (
      <figure
        ref={ref}
        className="relative w-full sm:w-[500px] shrink-0 aspect-[23/25] overflow-hidden rounded-4"
      >
        <div className="absolute w-full top-0 flex justify-between items-start z-10 py-3 px-3">
          {imgPreview ? (
            <Image
              width={70}
              height={70}
              alt="Business Logo"
              src={imgPreview}
            />
          ) : (
            <div className="w-[70px] h-[70px]"></div>
          )}
          {!hideKarobarLogo && (
            <Image
              alt="Logo for karobar"
              width={130}
              height={33}
              className="object-contain"
              src={REGION.logo.dark}
            />
          )}
        </div>
        <img className="object-cover w-full h-full" src={image} />
        {frameNumber == 2 && (
          <div className="absolute bottom-0 w-full text-center">
            <HeadingXl
              style={{ color: color }}
              className="pb-5 max-[600px]:text-20 max-[600px]:pb-4"
            >
              {formValues?.businessName}
            </HeadingXl>
            <div
              className="flex justify-between items-center text-white py-[8px] sm:py-[11px] px-2 sm:px-[33px]"
              style={{ backgroundColor: color }}
            >
              <div className="flex justify-center items-center gap-x-1">
                <span className="material-symbols-outlined text-14 sm:text-16">
                  call
                </span>
                <BodyMd className="text-white max-[600px]:text-14">
                  {formValues?.contactNumber || 'N/A'}
                </BodyMd>
              </div>
              <div className="flex justify-center items-center gap-x-1">
                <span className="material-symbols-outlined text-14 sm:text-16">
                  location_on
                </span>
                <BodyMd className="text-white max-[600px]:text-14">
                  {formValues?.businessAddress || 'N/A'}
                </BodyMd>
              </div>
            </div>
          </div>
        )}
        {frameNumber == 3 && (
          <div className="absolute bottom-0 w-full">
            <div
              className="text-white py-[10px] sm:py-[14px] px-3 sm:px-[33px]"
              style={{ backgroundColor: color }}
            >
              <HeadingXl className="text-white pb-2 max-[600px]:text-20">
                {formValues?.businessName}
              </HeadingXl>
              <div className="flex items-center gap-x-1">
                <BodyMd className="text-white max-[600px]:text-14">
                  {formValues?.businessAddress || 'N/A'}
                </BodyMd>

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3" />
                </svg>
                <BodyMd className="text-white max-[600px]:text-14">
                  {formValues?.contactNumber || 'N/A'}
                </BodyMd>
              </div>
            </div>
          </div>
        )}
        {frameNumber == 4 && (
          <div className="absolute bottom-0 w-full text-center">
            <HeadingXl
              style={{ color: color }}
              className="pb-5 max-[600px]:text-20 max-[600px]:pb-4"
            >
              {formValues?.businessName}
            </HeadingXl>
            <div className="flex justify-between items-center text-white py-[8px] sm:py-[11px] px-2 sm:px-[33px]">
              <div className="flex justify-center items-center gap-x-1">
                <span
                  style={{ color: color }}
                  className="material-symbols-outlined text-14 sm:text-16"
                >
                  call
                </span>
                <BodyMd className="text-black max-[600px]:text-14">
                  {formValues?.contactNumber || 'N/A'}
                </BodyMd>
              </div>
              <div className="flex justify-center items-center gap-x-1">
                <span
                  style={{ color: color }}
                  className="material-symbols-outlined text-14 sm:text-16"
                >
                  location_on
                </span>
                <BodyMd className="text-black max-[600px]:text-14">
                  {formValues?.businessAddress || 'N/A'}
                </BodyMd>
              </div>
            </div>
          </div>
        )}
      </figure>
    );
  }
);
GreetingCard.displayName = "GreetingCard";
export { GreetingCard };
