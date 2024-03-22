import { BodyLg, BodySm } from "@/components/ui/typography";
import Image from "next/image";
import React, { useEffect, useState } from "react";
const GreetingCard = React.forwardRef(
  ({ frameNumber, hideKarobarLogo, image, formValues }, ref) => {
    const [imgPreview, setImgPreview] = useState("");
    useEffect(() => {
      if (!formValues?.businessImage) {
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
        className="relative w-[70vw] lg:w-[38vw] xl:w-[400px] 2xl:w-[500px] shrink-0 aspect-[23/25] overflow-hidden rounded-4"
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
              src="/img/karobar-dark.png"
            />
          )}
        </div>
        <img className="object-cover w-full h-full" src={image} />
        {frameNumber == 2 && (
          <div className="absolute bottom-0 w-full text-center">
            <BodyLg className="text-[#f20b06] pb-4" weight="500">
              {formValues?.businessName}
            </BodyLg>
            <div
              className="flex justify-between items-center text-white py-2 px-2 sm:px-6"
              style={{ backgroundColor: "#f20b06" }}
            >
              <div className="flex justify-center items-center gap-x-1">
                <span className="material-symbols-outlined text-14">call</span>
                <BodySm className="text-white">
                  {formValues?.contactNumber}
                </BodySm>
              </div>
              <div className="flex justify-center items-center gap-x-1">
                <span className="material-symbols-outlined text-14">
                  location_on
                </span>
                <BodySm className="text-white">
                  {formValues?.businessAddress}
                </BodySm>
              </div>
            </div>
          </div>
        )}
        {frameNumber == 3 && (
          <div className="absolute bottom-0 w-full">
            <div
              className="text-white py-3 px-2 sm:px-6"
              style={{ backgroundColor: "#f20b06" }}
            >
              <BodyLg className="text-white pb-2" weight="500">
                {formValues?.businessName}
              </BodyLg>
              <div className="flex items-center gap-x-1">
                <BodySm className="text-white">
                  {formValues?.businessAddress}
                </BodySm>

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3" />
                </svg>
                <BodySm className="text-white">
                  {formValues?.contactNumber}
                </BodySm>
              </div>
            </div>
          </div>
        )}
        {frameNumber == 4 && (
          <div className="absolute bottom-0 w-full text-center">
            <BodyLg className="text-[#f20b06] pb-4" weight="500">
              {formValues?.businessName}
            </BodyLg>
            <div className="flex justify-between items-center text-white py-2 px-2 sm:px-6">
              <div className="flex justify-center items-center gap-x-1">
                <span className="material-symbols-outlined text-[#f20b06] text-14">
                  call
                </span>
                <BodySm className="text-black">
                  {formValues?.contactNumber}
                </BodySm>
              </div>
              <div className="flex justify-center items-center gap-x-1">
                <span className="material-symbols-outlined text-[#f20b06] text-14">
                  location_on
                </span>
                <BodySm className="text-black">
                  {formValues?.businessAddress}
                </BodySm>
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
