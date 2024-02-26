import Image from "next/image";
import { cn } from "@/lib/utils";
import React, { useEffect, useState } from "react";
import { Heading2Xl } from "@/components/ui/typography";

// business card for large screens
const BusinessCardStandard = React.forwardRef(
  ({ formValues, color, colorDarkShade }, ref) => {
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
    function getFirstLetterOfEveryWord(inputString) {
      if (!inputString || inputString.length === 0) {
        return "";
      }

      // Split the input string into an array of words
      const words = inputString.split(" ");

      // Extract the first letter of each word
      const firstLetters = words.map((word) => {
        // Ensure that the word is not empty
        if (word.length > 0) {
          return word.charAt(0); // Get the first character of the word
        } else {
          return ""; // Return an empty string for empty words
        }
      });

      // Join the first letters back into a single string
      return firstLetters.join("");
    }
    return (
      <div
        ref={ref}
        className={cn(
          "relative w-[520px] bg-white flex aspect-[40/21] rounded-[15.18px] outline-none shadow-2 overflow-hidden"
        )}
      >
        <div className="absolute z-20">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="348"
            height="292"
            fill="none"
            viewBox="0 0 348 292"
          >
            <path
              fill={color}
              d="M347.589 291.428C193.527 241.339 230.714 8.348 347.589 0H0v291.428h347.589z"
            ></path>
          </svg>
        </div>
        <div className="absolute z-10 left-[197px]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="157"
            height="292"
            fill="none"
            viewBox="0 0 157 292"
          >
            <path
              fill={colorDarkShade}
              d="M156.339 291.429C4.554 232.232 63.75 0 155.58 0H0l7.59 291.429h148.749z"
            ></path>
          </svg>
        </div>
        <div className="absolute w-full h-full z-30 flex">
          <div className="relative h-full p-[37px] w-[348px]">
            <h2 className="text-white font-semibold text-[22px] leading-[25.72px] pb-[6px]">
              {formValues?.yourName}
            </h2>
            <h3 className="text-white font-medium text-[13px] leading-[14.7px]">
              {formValues?.businessName}
            </h3>
            <hr className="w-[127px] border-t-[1.52px] mt-[20px] opacity-40 text-white" />
            <ul className="absolute bottom-[37px] left-[37px] flex flex-col gap-y-[13px]">
              {formValues?.contactNumber && (
                <li className="flex items-center gap-x-[6px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="19"
                    fill="none"
                    viewBox="0 0 20 19"
                  >
                    <g>
                      <rect
                        width="18.214"
                        height="18.214"
                        x="0.946"
                        y="0.304"
                        fill="#fff"
                        rx="9.107"
                      ></rect>
                      <path
                        fill={color}
                        fillRule="evenodd"
                        d="M5.5 6.158a1.301 1.301 0 011.301-1.3h.595c.373 0 .698.253.789.615l.48 1.918a.813.813 0 01-.302.848l-.56.42c-.059.044-.072.109-.055.153a4.894 4.894 0 002.904 2.905c.045.016.109.003.153-.055l.42-.56a.813.813 0 01.848-.302l1.918.48c.362.09.616.415.616.789v.594a1.301 1.301 0 01-1.3 1.301h-.976a6.83 6.83 0 01-6.83-6.83v-.976z"
                        clipRule="evenodd"
                      ></path>
                    </g>
                  </svg>
                  <span className="text-white text-[13px]">
                    {formValues?.contactNumber}
                  </span>
                </li>
              )}
              {formValues?.businessEmail && (
                <li className="flex items-center gap-x-[6px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="19"
                    fill="none"
                    viewBox="0 0 20 19"
                  >
                    <rect
                      width="18.214"
                      height="18.214"
                      x="0.947"
                      y="0.661"
                      fill="#fff"
                      rx="9.107"
                    ></rect>
                    <g fill={color} clipPath="url(#clip0_2446_197006)">
                      <path d="M6.07 8.504v3.256a1.139 1.139 0 001.138 1.138H12.9a1.138 1.138 0 001.138-1.138V8.504L10.65 10.59a1.138 1.138 0 01-1.193 0L6.07 8.504z"></path>
                      <path d="M14.038 7.836v-.06A1.138 1.138 0 0012.9 6.637H7.208a1.138 1.138 0 00-1.139 1.139v.06l3.687 2.268a.57.57 0 00.596 0l3.686-2.268z"></path>
                    </g>
                    <defs>
                      <clipPath id="clip0_2446_197006">
                        <path
                          fill="#fff"
                          d="M0 0H9.107V9.107H0z"
                          transform="translate(5.5 5.214)"
                        ></path>
                      </clipPath>
                    </defs>
                  </svg>
                  <span className="text-white text-[13px]">
                    {formValues?.businessEmail}
                  </span>
                </li>
              )}

              {formValues?.businessAddress && (
                <li className="flex items-center gap-x-[6px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="19"
                    fill="none"
                    viewBox="0 0 20 19"
                  >
                    <rect
                      width="18.214"
                      height="18.214"
                      x="0.947"
                      y="0.018"
                      fill="#fff"
                      rx="9.107"
                    ></rect>
                    <g clipPath="url(#clip0_2446_197012)">
                      <path
                        fill={color}
                        fillRule="evenodd"
                        d="M9.88 13.053l.026.015.01.006a.288.288 0 00.275 0l.01-.006.027-.015a7.43 7.43 0 001.452-1.147c.738-.756 1.504-1.89 1.504-3.35a3.13 3.13 0 10-6.26 0c0 1.46.766 2.594 1.503 3.35.313.318.653.608 1.018.865.14.1.286.194.434.282zm.174-3.359a1.139 1.139 0 100-2.277 1.139 1.139 0 000 2.277z"
                        clipRule="evenodd"
                      ></path>
                    </g>
                    <defs>
                      <clipPath id="clip0_2446_197012">
                        <path
                          fill="#fff"
                          d="M0 0H9.107V9.107H0z"
                          transform="translate(5.5 4.571)"
                        ></path>
                      </clipPath>
                    </defs>
                  </svg>
                  <span className="text-white text-[13px]">
                    {formValues?.businessAddress}
                  </span>
                </li>
              )}
            </ul>
          </div>
          <div className="bg-white h-full w-[172px] relative flex justify-center items-center">
            {imgPreview ? (
              <Image
                className="z-50 mr-12 w-[120px] h-auto"
                width={120}
                height={40}
                src={imgPreview}
                alt="business card logo"
              />
            ) : (
              <Heading2Xl className="z-50 mr-12" style={{ color: color }}>
                {getFirstLetterOfEveryWord(
                  formValues?.businessName
                ).toUpperCase()}
              </Heading2Xl>
            )}
          </div>
        </div>
      </div>
    );
  }
);
// business card for small screens
const BusinessCardStandardSmall = React.forwardRef(
  ({ formValues, color, colorDarkShade }, ref) => {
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
    function getFirstLetterOfEveryWord(inputString) {
      if (!inputString || inputString.length === 0) {
        return "";
      }

      // Split the input string into an array of words
      const words = inputString.split(" ");

      // Extract the first letter of each word
      const firstLetters = words.map((word) => {
        // Ensure that the word is not empty
        if (word.length > 0) {
          return word.charAt(0); // Get the first character of the word
        } else {
          return ""; // Return an empty string for empty words
        }
      });

      // Join the first letters back into a single string
      return firstLetters.join("");
    }
    return (
      <div
        ref={ref}
        className={cn(
          "relative w-[365px] bg-white flex aspect-[40/21] rounded-[15.18px] outline-none shadow-2 overflow-hidden"
        )}
      >
        <div className="absolute z-20">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="232px"
            height="100%"
            fill="none"
            viewBox="0 0 348 292"
          >
            <path
              fill={color}
              d="M347.589 291.428C193.527 241.339 230.714 8.348 347.589 0H0v291.428h347.589z"
            ></path>
          </svg>
        </div>
        <div className="absolute z-10 left-[134px]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="104"
            height="100%"
            fill="none"
            viewBox="0 0 157 292"
          >
            <path
              fill={colorDarkShade}
              d="M156.339 291.429C4.554 232.232 63.75 0 155.58 0H0l7.59 291.429h148.749z"
            ></path>
          </svg>
        </div>
        <div className="absolute w-full h-full z-30 flex">
          <div className="relative h-full p-[15px] w-[348px]">
            <h2 className="text-white font-semibold text-[18px] leading-[20.72px] pb-[6px]">
              {formValues?.yourName}
            </h2>
            <h3 className="text-white font-medium text-[12px] leading-[12.7px]">
              {formValues?.businessName}
            </h3>
            <hr className="w-[100px] border-t-[1.52px] mt-[14px] opacity-40 text-white" />
            <ul className="absolute bottom-[15px] left-[15px] flex flex-col gap-y-[9px]">
              {formValues?.contactNumber && (
                <li className="flex items-center gap-x-[4px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="14"
                    fill="none"
                    viewBox="0 0 20 19"
                  >
                    <g>
                      <rect
                        width="18.214"
                        height="18.214"
                        x="0.946"
                        y="0.304"
                        fill="#fff"
                        rx="9.107"
                      ></rect>
                      <path
                        fill={color}
                        fillRule="evenodd"
                        d="M5.5 6.158a1.301 1.301 0 011.301-1.3h.595c.373 0 .698.253.789.615l.48 1.918a.813.813 0 01-.302.848l-.56.42c-.059.044-.072.109-.055.153a4.894 4.894 0 002.904 2.905c.045.016.109.003.153-.055l.42-.56a.813.813 0 01.848-.302l1.918.48c.362.09.616.415.616.789v.594a1.301 1.301 0 01-1.3 1.301h-.976a6.83 6.83 0 01-6.83-6.83v-.976z"
                        clipRule="evenodd"
                      ></path>
                    </g>
                  </svg>
                  <span className="text-white text-[11px]">
                    {formValues?.contactNumber}
                  </span>
                </li>
              )}
              {formValues?.businessEmail && (
                <li className="flex items-center gap-x-[4px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="14"
                    fill="none"
                    viewBox="0 0 20 19"
                  >
                    <rect
                      width="18.214"
                      height="18.214"
                      x="0.947"
                      y="0.661"
                      fill="#fff"
                      rx="9.107"
                    ></rect>
                    <g fill={color} clipPath="url(#clip0_2446_197006)">
                      <path d="M6.07 8.504v3.256a1.139 1.139 0 001.138 1.138H12.9a1.138 1.138 0 001.138-1.138V8.504L10.65 10.59a1.138 1.138 0 01-1.193 0L6.07 8.504z"></path>
                      <path d="M14.038 7.836v-.06A1.138 1.138 0 0012.9 6.637H7.208a1.138 1.138 0 00-1.139 1.139v.06l3.687 2.268a.57.57 0 00.596 0l3.686-2.268z"></path>
                    </g>
                    <defs>
                      <clipPath id="clip0_2446_197006">
                        <path
                          fill="#fff"
                          d="M0 0H9.107V9.107H0z"
                          transform="translate(5.5 5.214)"
                        ></path>
                      </clipPath>
                    </defs>
                  </svg>
                  <span className="text-white text-[11px]">
                    {formValues?.businessEmail}
                  </span>
                </li>
              )}

              {formValues?.businessAddress && (
                <li className="flex items-center gap-x-[4px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="14"
                    fill="none"
                    viewBox="0 0 20 19"
                  >
                    <rect
                      width="18.214"
                      height="18.214"
                      x="0.947"
                      y="0.018"
                      fill="#fff"
                      rx="9.107"
                    ></rect>
                    <g clipPath="url(#clip0_2446_197012)">
                      <path
                        fill={color}
                        fillRule="evenodd"
                        d="M9.88 13.053l.026.015.01.006a.288.288 0 00.275 0l.01-.006.027-.015a7.43 7.43 0 001.452-1.147c.738-.756 1.504-1.89 1.504-3.35a3.13 3.13 0 10-6.26 0c0 1.46.766 2.594 1.503 3.35.313.318.653.608 1.018.865.14.1.286.194.434.282zm.174-3.359a1.139 1.139 0 100-2.277 1.139 1.139 0 000 2.277z"
                        clipRule="evenodd"
                      ></path>
                    </g>
                    <defs>
                      <clipPath id="clip0_2446_197012">
                        <path
                          fill="#fff"
                          d="M0 0H9.107V9.107H0z"
                          transform="translate(5.5 4.571)"
                        ></path>
                      </clipPath>
                    </defs>
                  </svg>
                  <span className="text-white text-[11px]">
                    {formValues?.businessAddress}
                  </span>
                </li>
              )}
            </ul>
          </div>
          <div className="bg-white h-full w-[172px] relative flex justify-center items-center">
            {imgPreview ? (
              <Image
                className="z-50 mr-12 w-[80px] h-auto"
                width={80}
                height={27}
                src={imgPreview}
                alt="business card logo"
              />
            ) : (
              <Heading2Xl className="z-50 mr-12" style={{ color: color }}>
                {getFirstLetterOfEveryWord(
                  formValues?.businessName
                ).toUpperCase()}
              </Heading2Xl>
            )}
          </div>
        </div>
      </div>
    );
  }
);
BusinessCardStandard.displayName = "Standard business card for large screens";
BusinessCardStandardSmall.displayName =
  "Standard business card for small screens";
export { BusinessCardStandard, BusinessCardStandardSmall };
