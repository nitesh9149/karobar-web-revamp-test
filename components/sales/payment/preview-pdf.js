import {
  BodyMd,
  Heading2Xl,
  HeadingLg,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useNumberToWordFormatter } from "@/hooks/use-number-to-words-formatter";
import { cn } from "@/utils";
import Image from "next/image";
import React from "react";

const InfoText = ({ title, value, className }) => {
  if (!value) return null;
  return (
    <div className={cn("flex items-start gap-4", className)}>
      <BodyMd className="text-pdf-secondary w-[120px] font-normal">
        {title}:
      </BodyMd>
      <BodyMd className="text-pdf-default font-medium max-w-[270px]">
        {value}
      </BodyMd>
    </div>
  );
};

const Ellipsis = () => {
  return <span className="text-[#C3C3C3]">•</span>;
};

const PreviewPdf = React.forwardRef(
  ({ type, businessDetail, paymentDetails }, ref) => {
    const currencyFormatter = useCurrencyPositionFormatter();
    const wordFormatter = useNumberToWordFormatter();
    const dateFormatter = useDateFormatter();
    return (
      <div
        id="report"
        ref={ref}
        className="w-[1150px] aspect-[0.907] space-y-[44px] bg-pdf-background p-[48px]"
      >
        <div className="flex justify-between items-center">
          <div className="flex gap-[12px] items-center">
            {businessDetail?.photo && (
              <Image
                src={businessDetail.photo}
                alt={businessDetail?.name}
                width={80}
                height={80}
              />
            )}
            <div className="space-y-[8px]">
              <HeadingLg className="font-semibold text-pdf-default capitalize">
                {businessDetail?.name}
              </HeadingLg>
              <div className="flex gap-[8px] items-center">
                {businessDetail?.phone_number && (
                  <BodyMd className="text-pdf-secondary font-normal">
                    {businessDetail.phone_number || "phone"}
                  </BodyMd>
                )}
                {businessDetail?.email && (
                  <>
                    <span aria-hidden>
                      <Ellipsis />
                    </span>
                    <BodyMd className="text-pdf-secondary font-normal">
                      {businessDetail.email}
                    </BodyMd>
                  </>
                )}
                {businessDetail?.address && (
                  <>
                    <span aria-hidden>
                      <Ellipsis />
                    </span>
                    <BodyMd className="text-pdf-secondary font-normal">
                      {businessDetail.address}
                    </BodyMd>
                  </>
                )}
              </div>
            </div>
          </div>
          {/* logo section */}
          <div className="flex gap-[8px] items-center justify-center">
            <Image
              unoptimized
              src="/img/report-branding.png"
              alt="logo of Karobar"
              width={188}
              height={58}
            />
            {/* <div className="space-y-[5px]">
              <h3 className="text-pdf-secondary text-16 font-normal">
                Generated From
              </h3>
              <h2 className="text-pdf-default text-20 font-semibold">
                Karobar App
              </h2>
            </div> */}
          </div>
        </div>
        <Heading2Xl className="text-center text-pdf-default">{type}</Heading2Xl>
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <InfoText
              title={type === "Payment In" ? "Received From" : "Paid By"}
              className="capitalize"
              value={paymentDetails?.party_details?.name}
            />
            <InfoText
              title="Phone No"
              value={paymentDetails?.party_details?.phone_number}
            />
            <InfoText
              title="Address"
              value={paymentDetails?.party_details?.address}
            />
          </div>
          <div className="space-y-3">
            <InfoText title="Voucher No" value={paymentDetails?.number} />
            <InfoText
              title="Date"
              value={
                paymentDetails?.date ? dateFormatter(paymentDetails.date) : ""
              }
            />
            <InfoText
              title="Payment Mode"
              value={paymentDetails?.from_account_name}
            />
          </div>
        </div>
        <div className="w-full h-[6px] bg-pdf-fill-primary" />
        <div className="flex gap-8 items-start">
          <div className="w-3/5 space-y-2 ">
            <HeadingMd className="text-pdf-default">Amount in Words</HeadingMd>
            <BodyMd className="text-pdf-default font-normal">
              {wordFormatter(paymentDetails?.total_amount ?? 0)}
            </BodyMd>
          </div>
          <div className="w-2/5 flex justify-between items-start">
            <HeadingXl className="text-pdf-default leading-8">
              Total Amount:
            </HeadingXl>
            <HeadingXl className="text-pdf-default leading-8">
              {currencyFormatter(paymentDetails?.total_amount ?? 0)}
            </HeadingXl>
          </div>
        </div>
        {paymentDetails?.note && (
          <div className="space-y-2 w-3/5">
            <HeadingMd className="text-pdf-default">Remarks</HeadingMd>
            <BodyMd className="text-pdf-default font-normal">
              {paymentDetails.note}
            </BodyMd>
          </div>
        )}
        <div className="flex flex-col h-[160px] justify-center items-end py-[24px] space-y-[10px]">
          {businessDetail?.signature && (
            <Image
              width={200}
              height={200}
              alt="authorized signature"
              // style={{ objectFit: "contain" }}
              src={businessDetail.signature}
            />
          )}
          <h2 className="text-18 font-semibold text-pdf-default">
            Authorized Signature
          </h2>
        </div>
      </div>
    );
  }
);

PreviewPdf.displayName = "PreviewPdf";

export { PreviewPdf };
