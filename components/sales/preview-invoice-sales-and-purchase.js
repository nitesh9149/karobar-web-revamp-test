import React, { useEffect, useRef } from "react";
import { Button } from "../ui/button";
import { DownloadIcon, PrintIcon } from "../icons";
import { HeadingLg } from "../ui/typography";
import { GoBackButton } from "../ui/go-back-button";
import { PaymentActions } from "./payment/payment-actions";
import { usePDF } from "@react-pdf/renderer";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { Skeleton } from "../ui/skeleton";
import { useTransactionDetail } from "@/features/transaction/queries-mutations";
import { useBusinessDetail } from "@/features/business/queries-mutations";
import {
  CompactPreviewInvoicePdf,
  StandardPreviewInvoicePdf,
} from "./preview-invoice-sales-purchase-pdf";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

const DynamicPdfViewer = dynamic(() => import("./pdf-viewer"), {
  ssr: false,
});

const PreviewInvoice = () => {
  const router = useRouter();
  const { invoiceId } = router.query;

  const { data: invoiceDetails, isLoading } = useTransactionDetail(invoiceId);

  const { data: businessDetail, isBusinessDetailLoading } = useBusinessDetail();

  const { data: paymentAccounts } = usePaymentAccounts();

  const accountDetail = paymentAccounts?.find(
    (account) =>
      account.idx == businessDetail?.meta?.invoice_settings?.default_account
  );

  const targetRef = useRef(null);
  const [instance, updateInstance] = usePDF({
    document: (
      <StandardPreviewInvoicePdf
        businessDetail={businessDetail}
        invoiceDetails={invoiceDetails}
        accountDetail={accountDetail}
      />
    ),
  });

  const handlePDFDownload = () => {
    const link = document.createElement("a");
    link.setAttribute("download", "test.pdf");
    link.href = instance.url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const iframe = targetRef.current;
    iframe.src = instance.url;
    iframe.onload = () => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    };
  };

  //update instance every time invoiceDetails changes which rerenders pdf comp.
  useEffect(() => {
    updateInstance(
      <StandardPreviewInvoicePdf
        businessDetail={businessDetail}
        invoiceDetails={invoiceDetails}
        accountDetail={accountDetail}
      />
    );
  });

  return (
    <div>
      <div className="flex flex-col md:flex-row gap-y-4 items-start justify-between md:items-center py-6 px-4 md:px-6 bg-background">
        <div className="flex gap-1 items-center">
          <GoBackButton />
          {isLoading ? (
            <Skeleton className="w-60 h-6 rounded-4" />
          ) : (
            <HeadingLg>
              {PAYMENT_TYPE_TITLE[invoiceDetails?.type]} #
              {invoiceDetails?.number}
            </HeadingLg>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Button
            size="2"
            iconStart={DownloadIcon}
            onClick={handlePDFDownload}
            disabled={isLoading || isBusinessDetailLoading}
          >
            Download PDF
          </Button>
          <Button
            size="2"
            intent="outline"
            disabled={isLoading || isBusinessDetailLoading}
            iconStart={PrintIcon}
            onClick={handlePrint}
          >
            Print PDF
          </Button>
          <PaymentActions
            type={invoiceDetails?.type}
            disabled={isLoading || isBusinessDetailLoading}
            isPdfActions={true}
            invoiceDetails={invoiceDetails}
          />
        </div>
      </div>
      <iframe ref={targetRef} className="hidden" />
      <div className="py-6 bg-secondary">
        {instance.loading || !instance?.url ? (
          <div className="w-[595px] h-[841px] mx-auto bg-surface animate-pulse rounded-3"></div>
        ) : (
          <div className="w-[595px] h-[841px] mx-auto rounded-3 bg-surface">
            <DynamicPdfViewer url={instance.url} pageLoading={false} />
          </div>
        )}
      </div>
    </div>
  );
};

const PAYMENT_TYPE = {
  paymentIn: "payment-in",
  paymentOut: "payment-out",
};

// payment types get's mapped to the title that is to be displayed in UI
const PAYMENT_TYPE_TITLE = {
  "payment-in": "Payment In",
  "payment-out": "Payment Out",
};

export { PreviewInvoice };
