import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useNumberToWordFormatter } from "@/hooks/use-number-to-words-formatter";
import { cn } from "@/utils";
import Image from "next/image";
import React from "react";

const ReportBodyMd = ({ children, className }) => {
  return (
    <h3 className={cn("text-pdf-secondary text-[6px]", className)}>
      {children}
    </h3>
  );
};

const ReportHeadingXl = ({ children, className }) => {
  return (
    <h3 className={cn("text-[10px] font-bold text-pdf-default", className)}>
      {children}
    </h3>
  );
};

const ReportHeadingLg = ({ children, className }) => {
  return (
    <h4 className={cn("text-12 font-semibold text-pdf-default", className)}>
      {children}
    </h4>
  );
};

const ReportHeadingMd = ({ children, className }) => {
  return (
    <h4 className={cn("text-[8px] font-semibold text-pdf-default", className)}>
      {children}
    </h4>
  );
};

const InfoText = ({ title, value, className }) => {
  if (!value) return null;
  return (
    <div className={cn("flex items-start gap-1.5 w-[130px]", className)}>
      <ReportBodyMd className="w-[55px] font-normal">{title}:</ReportBodyMd>
      <ReportBodyMd className="text-pdf-default font-medium">
        {value}
      </ReportBodyMd>
    </div>
  );
};

const Ellipsis = () => {
  return <div className="text-[#C3C3C3] text-[6px]">•</div>;
};

const PreviewPdf = React.forwardRef(
  ({ type, businessDetail, paymentDetails }, ref) => {
    const currencyFormatter = useCurrencyPositionFormatter();
    const wordFormatter = useNumberToWordFormatter();
    const dateFormatter = useDateFormatter();
    return (
      <div ref={ref} className="w-full space-y-4 bg-pdf-background p-4">
        <div className="flex justify-between items-center">
          <div className="flex gap-1.5">
            <figure className="size-[34px] relative overflow-hidden">
              {businessDetail?.photo && (
                <Image
                  src={businessDetail.photo}
                  alt={businessDetail?.name}
                  fill
                  className="flex-shrink-0"
                />
              )}
            </figure>
            <div className="flex flex-col justify-center gap-1">
              <ReportHeadingLg className="capitalize">
                {businessDetail?.name}
              </ReportHeadingLg>
              <div className="flex gap-1 items-start">
                {businessDetail?.phone_number && (
                  <ReportBodyMd>
                    {businessDetail.phone_number || "phone"}
                  </ReportBodyMd>
                )}
                {businessDetail?.email && (
                  <>
                    <span aria-hidden>
                      <Ellipsis />
                    </span>
                    <ReportBodyMd>{businessDetail.email}</ReportBodyMd>
                  </>
                )}
                {businessDetail?.address && (
                  <>
                    <span aria-hidden>
                      <Ellipsis />
                    </span>
                    <ReportBodyMd>{businessDetail.address}</ReportBodyMd>
                  </>
                )}
              </div>
            </div>
          </div>
          {/* logo section */}
          <Image
            unoptimized
            src="/region/nepal/karobar-light.png"
            alt="logo of Karobar"
            width={78}
            height={24}
          />
        </div>
        <h1 className="text-center text-14 font-bold text-pdf-default">
          {type}
        </h1>
        <div className="flex items-start justify-between">
          <div className="space-y-1.5">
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
          <div className="space-y-1.5">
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
        <div className="w-full h-[3px] bg-pdf-fill-primary" />
        <div className="flex gap-8 items-start">
          <div className="w-[58%] space-y-1">
            <ReportHeadingMd>Amount in Words</ReportHeadingMd>
            <ReportBodyMd className="text-pdf-default font-normal">
              {wordFormatter(paymentDetails?.total_amount ?? 0)}
            </ReportBodyMd>
          </div>
          <div className="w-[38%] flex justify-between items-start">
            <ReportHeadingXl>Total Amount</ReportHeadingXl>
            <ReportHeadingXl>
              {currencyFormatter(paymentDetails?.total_amount ?? 0)}
            </ReportHeadingXl>
          </div>
        </div>
        {paymentDetails?.note && (
          <div className="space-y-1 w-[48%]">
            <ReportHeadingMd>Remarks</ReportHeadingMd>
            <ReportBodyMd className="text-pdf-default font-normal">
              {paymentDetails.note}
            </ReportBodyMd>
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
          <ReportHeadingMd>Authorized Signature</ReportHeadingMd>
        </div>
      </div>
    );
  },
);

PreviewPdf.displayName = "PreviewPdf";

export { PreviewPdf };
