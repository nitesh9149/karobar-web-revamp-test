import Image from "next/image";
import { cn, getFirstLetterOfEveryWord } from "@/utils";
import React, { useEffect, useState } from "react";
import { Heading2Xl } from "@/components/ui/typography";

const BusinessCardDynamic = React.forwardRef(
  ({ formValues, colorDarkShade, color }, ref) => {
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
      <div
        ref={ref}
        className={cn(
          "relative w-[520px] flex-shrink-0 flex aspect-[40/21] rounded-[15.18px] bg-white outline-none shadow-2 overflow-hidden"
        )}
      >
        <div className="flex justify-between w-full p-[34px] z-30">
          {imgPreview ? (
            <figure className="relative w-[140px] h-[100px] z-50">
              <Image
                className="object-contain object-left"
                fill
                src={imgPreview}
                alt="business card logo"
              />
            </figure>
          ) : (
            <Heading2Xl className="z-50" style={{ color: color }}>
              {getFirstLetterOfEveryWord(formValues?.businessName)
                .slice(0, 4)
                .toUpperCase()}
            </Heading2Xl>
          )}

          <div className="flex flex-col justify-between items-end py-2">
            <div className="w-[207px] text-right">
              <h2 className="font-bold text-[22px] leading-[25.72px] pb-[6px] text-white">
                {formValues?.yourName}
              </h2>
              <h3 className="font-normal text-[13px] leading-[14.7px] text-white">
                {formValues?.businessName}
              </h3>
            </div>
            <ul className="flex flex-col gap-y-[10px] max-w-[246px]">
              {formValues?.contactNumber && (
                <li className="flex items-center flex-row-reverse gap-x-[8px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="none"
                    viewBox="0 0 10 10"
                  >
                    <g clipPath="url(#clip0_2230_17229)">
                      <path
                        stroke="#fff"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="0.833"
                        d="M4.397 2.6 2.987.973c-.162-.188-.46-.187-.648.002l-1.16 1.162c-.345.345-.443.858-.244 1.27a12.17 12.17 0 0 0 5.65 5.657c.412.2.924.101 1.27-.244l1.17-1.172c.189-.19.19-.49 0-.652L7.392 5.594c-.171-.147-.437-.127-.608.044l-.568.57a.19.19 0 0 1-.23.036 6.07 6.07 0 0 1-2.234-2.236.19.19 0 0 1 .037-.231l.566-.567c.172-.173.19-.44.042-.61z"
                      ></path>
                    </g>
                    <defs>
                      <clipPath id="clip0_2230_17229">
                        <path fill="#fff" d="M0 0h10v10H0z"></path>
                      </clipPath>
                    </defs>
                  </svg>
                  <span className="text-[13px] text-white">
                    {formValues?.contactNumber}
                  </span>
                </li>
              )}
              {formValues?.businessEmail && (
                <li className="flex items-center flex-row-reverse gap-x-[8px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="none"
                    viewBox="0 0 10 10"
                  >
                    <path
                      stroke="#fff"
                      strokeLinecap="round"
                      strokeWidth="0.833"
                      d="M8.333 2.083H1.667a.417.417 0 0 0-.417.417v5c0 .23.187.417.417.417h6.666c.23 0 .417-.187.417-.417v-5a.417.417 0 0 0-.417-.417Z"
                    ></path>
                    <path
                      stroke="#fff"
                      strokeLinecap="round"
                      strokeWidth="0.833"
                      d="M1.25 2.708 5 5l3.75-2.292"
                    ></path>
                  </svg>
                  <span className="text-[13px] break-all text-white">
                    {formValues?.businessEmail}
                  </span>
                </li>
              )}

              {formValues?.businessAddress && (
                <li className="flex items-center flex-row-reverse gap-x-[8px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="none"
                    viewBox="0 0 10 10"
                  >
                    <path
                      stroke="#fff"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="0.838"
                      d="m5 8.829.3-.339q.512-.584.92-1.113l.226-.297q1.41-1.902 1.411-3.017A2.865 2.865 0 0 0 5 1.19a2.865 2.865 0 0 0-2.857 2.873q0 1.116 1.41 3.017l.226.297q.585.748 1.22 1.452z"
                      clipRule="evenodd"
                    ></path>
                    <path
                      stroke="#fff"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="0.838"
                      d="M5 5.238a1.19 1.19 0 1 0 0-2.38 1.19 1.19 0 0 0 0 2.38"
                    ></path>
                  </svg>
                  <span className="text-[13px] text-white">
                    {formValues?.businessAddress}
                  </span>
                </li>
              )}
            </ul>
          </div>
        </div>
        <div className="absolute bottom-0 left-[105px] h-44">
          <svg
            className="h-full w-full"
            xmlns="http://www.w3.org/2000/svg"
            width="137"
            height="120"
            fill="none"
            viewBox="0 0 137 120"
          >
            <path fill={colorDarkShade} d="M71.5 0H137v120H0z"></path>
          </svg>
        </div>
        <div className="absolute right-0 w-[80%] h-full z-20">
          <svg
            className="h-full w-full"
            xmlns="http://www.w3.org/2000/svg"
            width="240"
            height="192"
            fill="none"
            viewBox="0 0 240 192"
          >
            <path
              fill={color}
              d="M108 0h127a5 5 0 0 1 5 5v182a5 5 0 0 1-5 5H0z"
            ></path>
          </svg>
        </div>
        <div
          className="absolute z-10 right-0 w-[5rem] h-full"
          style={{ backgroundColor: color }}
        ></div>
      </div>
    );
  }
);
BusinessCardDynamic.displayName = "BusinessCardDynamic";
export { BusinessCardDynamic };
