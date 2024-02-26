import Image from "next/image";
import { cn } from "@/lib/utils";
import React, { useEffect, useState } from "react";
import { Heading2Xl } from "@/components/ui/typography";
// business card for large screens
const BusinessCardSimple = React.forwardRef(({ formValues, color }, ref) => {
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
        "w-[520px] flex-shrink-0 flex aspect-[40/21] rounded-[15.18px] bg-white outline-none shadow-2 overflow-hidden"
      )}
    >
      <div className="relative h-full p-[37px] w-[348px]">
        <h2
          className="font-semibold text-[22px] leading-[25.72px] pb-[6px]"
          style={{ color: color }}
        >
          {formValues?.yourName}
        </h2>
        <h3
          className="font-medium text-[13px] leading-[14.7px]"
          style={{ color: "#151B28" }}
        >
          {formValues?.businessName}
        </h3>
        <div className="relative w-fit">
          <hr className="w-[145px] border-t-[2.29px] border-[#151B28] mt-[20px] opacity-1 " />
          <div
            className="absolute w-[50%] h-full left-0 top-0"
            style={{ backgroundColor: color }}
          ></div>
        </div>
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
                    fill={color}
                    rx="9.107"
                  ></rect>
                  <path
                    fill="#fff"
                    fillRule="evenodd"
                    d="M5.5 6.158a1.301 1.301 0 011.301-1.3h.595c.373 0 .698.253.789.615l.48 1.918a.813.813 0 01-.302.848l-.56.42c-.059.044-.072.109-.055.153a4.894 4.894 0 002.904 2.905c.045.016.109.003.153-.055l.42-.56a.813.813 0 01.848-.302l1.918.48c.362.09.616.415.616.789v.594a1.301 1.301 0 01-1.3 1.301h-.976a6.83 6.83 0 01-6.83-6.83v-.976z"
                    clipRule="evenodd"
                  ></path>
                </g>
              </svg>
              <span className="text-[13px]" style={{ color: "#151B28" }}>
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
                  fill={color}
                  rx="9.107"
                ></rect>
                <g fill="#fff" clipPath="url(#clip0_2446_197006)">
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
              <span className="text-[13px]" style={{ color: "#151B28" }}>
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
                  fill={color}
                  rx="9.107"
                ></rect>
                <g clipPath="url(#clip0_2446_197012)">
                  <path
                    fill="#fff"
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
              <span className="text-[13px]" style={{ color: "#151B28" }}>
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
            {getFirstLetterOfEveryWord(formValues?.businessName).toUpperCase()}
          </Heading2Xl>
        )}
      </div>
    </div>
  );
});
// business card for small screens
const BusinessCardSimpleSmall = React.forwardRef(
  ({ formValues, color }, ref) => {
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
          "w-[365px] flex-shrink-0 flex aspect-[40/21] rounded-[15.18px] bg-white outline-none shadow-2 overflow-hidden"
        )}
      >
        <div className="relative h-full p-[15px] w-[348px]">
          <h2
            className="font-semibold text-[18px] leading-[20.72px] pb-[6px]"
            style={{ color: color }}
          >
            {formValues?.yourName}
          </h2>
          <h3
            className="font-medium text-[12px] leading-[12.7px]"
            style={{ color: "#151B28" }}
          >
            {formValues?.businessName}
          </h3>
          <div className="relative w-fit">
            <hr className="w-[110px] border-t-[2.29px] border-[#151B28] mt-[14px] opacity-1 " />
            <div
              className="absolute w-[50%] h-full left-0 top-0"
              style={{ backgroundColor: color }}
            ></div>
          </div>
          <ul className="absolute bottom-[15px] left-[15px] flex flex-col gap-y-[9px]">
            {formValues?.contactNumber && (
              <li className="flex items-center gap-x-[6px]">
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
                      fill={color}
                      rx="9.107"
                    ></rect>
                    <path
                      fill="#fff"
                      fillRule="evenodd"
                      d="M5.5 6.158a1.301 1.301 0 011.301-1.3h.595c.373 0 .698.253.789.615l.48 1.918a.813.813 0 01-.302.848l-.56.42c-.059.044-.072.109-.055.153a4.894 4.894 0 002.904 2.905c.045.016.109.003.153-.055l.42-.56a.813.813 0 01.848-.302l1.918.48c.362.09.616.415.616.789v.594a1.301 1.301 0 01-1.3 1.301h-.976a6.83 6.83 0 01-6.83-6.83v-.976z"
                      clipRule="evenodd"
                    ></path>
                  </g>
                </svg>
                <span className="text-[11px]" style={{ color: "#151B28" }}>
                  {formValues?.contactNumber}
                </span>
              </li>
            )}
            {formValues?.businessEmail && (
              <li className="flex items-center gap-x-[6px]">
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
                    fill={color}
                    rx="9.107"
                  ></rect>
                  <g fill="#fff" clipPath="url(#clip0_2446_197006)">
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
                <span className="text-[11px]" style={{ color: "#151B28" }}>
                  {formValues?.businessEmail}
                </span>
              </li>
            )}

            {formValues?.businessAddress && (
              <li className="flex items-center gap-x-[6px]">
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
                    fill={color}
                    rx="9.107"
                  ></rect>
                  <g clipPath="url(#clip0_2446_197012)">
                    <path
                      fill="#fff"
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
                <span className="text-[11px]" style={{ color: "#151B28" }}>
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
    );
  }
);
BusinessCardSimple.displayName = "Simple business card for large screens";
BusinessCardSimpleSmall.displayName = "Simple business card for small screens";
export { BusinessCardSimple, BusinessCardSimpleSmall };
