import React, { useRef } from "react";
import { HeadingLg } from "../ui/typography";
import { GoBackButton } from "../ui/go-back-button";
import { PaymentActions } from "./payment/payment-actions";
import { PreviewPaymentPdf } from "./payment/preview-payment-pdf";
import { PAYMENT_TYPE_TRANS_KEY_MAPPING } from "./payment/payment-form";
import { useRouter } from "next/router";
import { Skeleton } from "../ui/skeleton";
import { useTransactionDetail } from "@/features/transaction/queries-mutations";
import { useUserStore } from "@/stores/user";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { CalendarTypeEnum } from "@/config/region";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useNumberToWordFormatter } from "@/hooks/use-number-to-words-formatter";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { BlobProvider, PDFDownloadLink } from "@react-pdf/renderer";
import { DownloadIcon, PrintIcon } from "../icons";
import { buttonVariants } from "../ui/button";
import { cn, isCurrentBusinessArchived } from "@/utils";
import dynamic from "next/dynamic";
import { BridgeContextProvider } from "@/context/bridge-context";
import mixpanel from "@/lib/mixpanel";
import { ThermalPreviewInvoicePdf } from "./preview-invoice-sales-purchase-pdf";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { useLanguage } from "@/hooks/use-language";
import { useUserCountry } from "@/hooks/use-user-country";

const DynamicPdfViewer = dynamic(() => import("./pdf-viewer"), {
  ssr: false,
});

// `ReceiptPrinter` pulls in jsprintmanager (~280 KB) and is only needed when a
// user prints, so it is loaded lazily instead of in this route's main bundle.
const ThermalPrinterButton = dynamic(() => import("../ReceiptPrinter"), {
  ssr: false,
});

const PreviewInvoice = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const country = useUserCountry();
  const { invoiceId, type } = router.query;
  const [selectedLanguage] = useLanguage();
  const { data: paymentDetails, isLoading } = useTransactionDetail(invoiceId);
  const { data: paymentMethods, isPaymentMethodsLoading } =
    usePaymentAccounts();

  if (paymentDetails?.type && paymentDetails?.type !== type) {
    throw { response: { status: 404 } };
  }

  const preferences = useUserStore((state) => state.preferences);
  const dateFormatter = useDateFormatter();
  const nepaliDateFormatter = useDateFormatter(CalendarTypeEnum.bs);
  const adDateFormatter = useDateFormatter(CalendarTypeEnum.ad);
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  const { business, invoiceSettings, permissions } = useBusinessStore(
    useShallow((state) => ({
      business: state.business,
      invoiceSettings: {
        ...state.settings.invoiceSettings,
        showRemarksOnInvoice:
          state.settings.invoiceSettings.showRemarksOnInvoice ?? true,
      },
      permissions: state.permissions,
    })),
  );
  const targetRef = useRef(null);

  const handlePrint = (url) => {
    const iframe = targetRef.current;
    iframe.src = url;
    iframe.onload = () => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    };
  };
  const accountDetail = paymentMethods?.find(
    (account) => account.idx == invoiceSettings?.defaultAccount,
  );

  const previewInvoiceStyle =
    invoiceSettings?.defaultPrintType === "thermal" ? (
      <ThermalPreviewInvoicePdf
        invoiceSettings={invoiceSettings}
        invoiceDetails={paymentDetails}
        isLoading={isLoading}
      />
    ) : (
      <PreviewPaymentPdf
        paymentDetails={paymentDetails}
        accountDetail={accountDetail}
      />
    );

  const contextValues = {
    t,
    country,
    selectedLanguage,
    permissions,
    preferences,
    business,
    invoiceSettings,
    dateFormatter,
    nepaliDateFormatter,
    adDateFormatter,
    currencyPositionFormatter,
    numberToWordFormatter,
    translateTypeWithNumber,
  };

  const printText = t(
    invoiceSettings?.defaultPrintType === "thermal"
      ? "printReceipt"
      : "printPDF",
  );

  const translatedPaymentTitle = t(
    PAYMENT_TYPE_TRANS_KEY_MAPPING[paymentDetails?.type],
  );

  return (
    <>
      <NextSeo
        title={t("previewTextFill", {
          text: `${translatedPaymentTitle} ${t("invoice")}`,
        })}
      />

      <div className="flex flex-col md:flex-row gap-y-4 items-start justify-between md:items-center py-6 px-4 md:px-6 bg-background">
        <div className="flex gap-1 items-center">
          <GoBackButton />
          {isLoading ? (
            <Skeleton className="w-60 h-6 rounded-4" />
          ) : (
            <HeadingLg>
              {translatedPaymentTitle} #
              {paymentDetails?.manual_number || paymentDetails?.number}
            </HeadingLg>
          )}
        </div>
        <div className="flex items-center gap-3">
          {invoiceSettings?.defaultPrintType !== "thermal" && (
            <PDFDownloadLink
              document={
                <BridgeContextProvider value={contextValues}>
                  <PreviewPaymentPdf paymentDetails={paymentDetails} />
                </BridgeContextProvider>
              }
              fileName={`${paymentDetails?.party_details?.name} ${
                translatedPaymentTitle
              }.pdf`}
            >
              {({ loading, error }) => (
                <button
                  onClick={() => {
                    mixpanel.trackViewInvoiceAction({ download: true });
                  }}
                  className={cn(
                    buttonVariants({
                      size: 2,
                      disabled: isLoading || !!loading || !!error,
                    }),
                  )}
                >
                  <span>
                    <DownloadIcon />
                  </span>
                  {t("downloadPDF")}
                </button>
              )}
            </PDFDownloadLink>
          )}

          {invoiceSettings?.defaultPrintType === "thermal" ? (
            <ThermalPrinterButton
              isLoading={isLoading}
              business={business}
              invoiceSettings={invoiceSettings}
              invoiceDetails={paymentDetails}
            />
          ) : (
            <BlobProvider
              document={
                <BridgeContextProvider value={contextValues}>
                  {previewInvoiceStyle}
                </BridgeContextProvider>
              }
            >
              {({ url, loading, error }) => (
                <button
                  className={cn(
                    buttonVariants({
                      size: 2,
                      intent: "outline",
                      disabled: isLoading || !!loading || !!error,
                      className: "cursor-pointer",
                    }),
                  )}
                  onClick={() => {
                    handlePrint(url);
                    mixpanel.trackViewInvoiceAction({ print: true });
                  }}
                >
                  <span>
                    <PrintIcon />
                  </span>
                  {printText}
                </button>
              )}
            </BlobProvider>
          )}

          {!isCurrentBusinessArchived() && (
            <PaymentActions
              type={paymentDetails?.type}
              disabled={isLoading || isPaymentMethodsLoading}
              isPdfActions={true}
              paymentDetails={paymentDetails}
            />
          )}
        </div>
      </div>
      <BlobProvider
        document={
          <BridgeContextProvider value={contextValues}>
            {previewInvoiceStyle}
          </BridgeContextProvider>
        }
      >
        {({ url, loading, error }) => (
          <div className="py-6 bg-secondary min-h-[calc(100vh-148px)]">
            {loading || error ? (
              <div
                className={cn(
                  "w-[595px] h-[842px] mx-auto bg-surface animate-pulse rounded-3",
                  invoiceSettings?.printPageSize === "a5" &&
                    "w-[420px] h-[595px]",
                  invoiceSettings?.printPageSize === "inch3" &&
                    "w-[350px] min-h-[350px]",
                  invoiceSettings?.printPageSize === "inch2" &&
                    "w-[300px] min-h-[350px]",
                )}
              />
            ) : (
              <div
                className={cn(
                  "w-[595px] min-h-[842px] mx-auto rounded-3 bg-surface",
                  invoiceSettings?.printPageSize === "a5" &&
                    "w-[420px] h-[595px]",
                  invoiceSettings?.printPageSize === "inch3" &&
                    "w-[350px] min-h-[350px]",
                  invoiceSettings?.printPageSize === "inch2" &&
                    "w-[300px] min-h-[350px]",
                )}
              >
                <DynamicPdfViewer
                  url={url}
                  pageLoading={false}
                  pageWidth={
                    invoiceSettings?.printPageSize === "a5"
                      ? 420
                      : invoiceSettings?.printPageSize === "inch3"
                        ? 350
                        : invoiceSettings?.printPageSize === "inch2"
                          ? 300
                          : 595
                  }
                />
              </div>
            )}
          </div>
        )}
      </BlobProvider>
      <iframe ref={targetRef} className="hidden" />
    </>
  );
};

export { PreviewInvoice };
