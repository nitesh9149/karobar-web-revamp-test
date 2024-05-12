import Avatar from "@/components/avatar";
import {
  BodyMd,
  Heading2Xl,
  HeadingLg,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";
import { useBusiness } from "@/context/business";
import { format } from "date-fns";
import Image from "next/image";
import React from "react";

const info = {
  name: "Hamro Pasal",
  phone: "+977 9804023222",
  email: "hamropasal@gmail.com",
  address: "Kathmandu, Nepal",
};

const InfoText = ({ title, value }) => {
  return (
    <div className="flex items-center gap-4">
      <BodyMd weight="400" className="text-[#65636D] w-[120px]">
        {title}:
      </BodyMd>
      <BodyMd weight="500" className="text-[#211F26]">
        {value}
      </BodyMd>
    </div>
  );
};

const Ellipsis = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="4"
      height="4"
      viewBox="0 0 4 4"
      fill="none"
    >
      <circle cx="2" cy="2" r="2" fill="#C3C3C3" />
    </svg>
  );
};

const PreviewPdf = React.forwardRef(({ type, paymentDetails }, ref) => {
  const { business } = useBusiness();
  console.log({ paymentDetails });
  return (
    <div
      ref={ref}
      className="w-[1140px] aspect-[0.707] space-y-11 bg-[#FFF] p-12"
    >
      <div className="flex justify-between items-center">
        <div className="flex gap-3 items-center">
          {business?.business?.photo && (
            <Avatar
              src={business.business.photo}
              fallback="HP"
              className="size-20"
            />
          )}
          <div className="space-y-2">
            <HeadingLg className="font-semibold text-[#211F26]">
              {business?.business?.name}
            </HeadingLg>
            <div className="flex gap-2 items-center">
              <BodyMd weight="400" className="text-[#65636D]">
                {info.phone}
              </BodyMd>
              <span aria-hidden>
                <Ellipsis />
              </span>
              <BodyMd weight="400" className="text-[#65636D]">
                {info.email}
              </BodyMd>
              <span aria-hidden>
                <Ellipsis />
              </span>
              <BodyMd weight="400" className="text-[#65636D]">
                {info.address}
              </BodyMd>
            </div>
          </div>
        </div>
        {/* logo section */}
        <div className="flex gap-2 items-center">
          <Avatar
            src="/img/logo.png"
            alt="logo of karobar"
            className="size-14"
          />
          <div className="space-y-[5px]">
            <BodyMd weight="400" className="text-[#65636D]">
              Generated From
            </BodyMd>
            <HeadingLg className="text-[#211F26]">Karobar App</HeadingLg>
          </div>
        </div>
      </div>
      <Heading2Xl className="text-center">{type}</Heading2Xl>
      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <InfoText title="Paid From" value={paymentDetails?.party_name} />
          <InfoText title="Phone No" value="9812345678" />
          <InfoText title="Address" value="Kathmandu, Nepal" />
        </div>
        <div className="space-y-3">
          <InfoText title="Voucher No" value="Ram Karki" />
          <InfoText
            title="Date"
            value={
              paymentDetails?.date
                ? format(paymentDetails.date, "yyyy/MM/dd")
                : ""
            }
          />
          <InfoText
            title="Payment Mode"
            value={paymentDetails?.from_account_name}
          />
        </div>
      </div>
      <div className="w-full h-[6px] bg-[#3AB98D]" />
      <div className="flex gap-8 items-center">
        <div className="grow space-y-2">
          <HeadingMd className="text-[#211F26]">Amount in Words</HeadingMd>
          <BodyMd weight="400" className="text-[#211F26]">
            Twenty Three Thousand Seven Hundred and Fifty Rupees Only
          </BodyMd>
        </div>
        <div className="w-[352px] flex justify-between items-center">
          <HeadingXl className="text-[#211F26] leading-8">
            Total Amount
          </HeadingXl>
          <HeadingXl className="text-[#211F26] leading-8">
            Rs. {paymentDetails?.total_amount}
          </HeadingXl>
        </div>
      </div>
      <div className="flex flex-col justify-center items-end py-6 space-y-2">
        <figure className="w-[450px] h-[84px] relative overflow-hidden">
          {paymentDetails?.authorizedSignature && (
            <Image
              alt="authorized signature"
              fill
              src={paymentDetails.authorizedSignature}
            />
          )}
        </figure>
        <HeadingMd className="text-[#211F26]">Authorized Signature</HeadingMd>
      </div>
    </div>
  );
});

PreviewPdf.displayName = "PreviewPdf";

export { PreviewPdf };
