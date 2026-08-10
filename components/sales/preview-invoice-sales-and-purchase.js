import React, { useRef } from "react";
import { HeadingLg } from "../ui/typography";
import { GoBackButton } from "../ui/go-back-button";
import { useRouter } from "next/router";
import { Skeleton } from "../ui/skeleton";
import { useTransactionDetail } from "@/features/transaction/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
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
import {
  CompactPreviewInvoicePdf,
  StandardPreviewInvoicePdf,
  ThermalPreviewInvoicePdf,
} from "./preview-invoice-sales-purchase-pdf";
import { InvoicePdfActions } from "./invoice-pdf-actions";
import { INVOICE_TYPE_TITLE } from "./create-edit-invoice-form";
import mixpanel from "@/lib/mixpanel";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { useLanguage } from "@/hooks/use-language";
import { useUserCountry } from "@/hooks/use-user-country";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { useNumberFormatter } from "@/hooks/use-number-formatter";
import { useDecimalPlaceFormatter } from "@/hooks/use-decimal-place-formatter";

const DynamicPdfViewer = dynamic(() => import("./pdf-viewer"), {
  ssr: false,
});

// Lazily loaded: ReceiptPrinter pulls in jsprintmanager (~280 KB), only needed on print.
const ThermalPrinterButton = dynamic(() => import("../ReceiptPrinter"), {
  ssr: false,
});

const PreviewInvoice = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const country = useUserCountry();

  const { invoiceId, type } = router.query;
  const [selectedLanguage] = useLanguage();
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
  const { data: invoiceDetails, isLoading } = useTransactionDetail(invoiceId);
  const { data: paymentMethods, isPaymentMethodsLoading } =
    usePaymentAccounts();

  if (invoiceDetails?.type && invoiceDetails?.type !== type) {
    throw { response: { status: 404 } };
  }
  const isQuotation = invoiceDetails?.type === "estimate";

  const { preferences, user } = useUserStore();
  const dateFormatter = useDateFormatter();
  const nepaliDateFormatter = useDateFormatter(CalendarTypeEnum.bs);
  const adDateFormatter = useDateFormatter(CalendarTypeEnum.ad);
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const quantityFormatter = useQuantityFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  const numberFormatter = useNumberFormatter();
  const decimalFormatter = useDecimalPlaceFormatter();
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

  const accountDetail = paymentMethods?.find(
    (account) => account.idx == invoiceSettings?.defaultAccount,
  );

  const targetRef = useRef(null);

  const handlePrint = (url) => {
    if (url) {
      const iframe = targetRef.current;
      iframe.src = url;
      iframe.onload = () => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      };
    }
  };

  const contextValues = {
    t,
    country,
    selectedLanguage,
    isQuotation,
    permissions,
    preferences,
    business,
    invoiceSettings,
    dateFormatter,
    nepaliDateFormatter,
    adDateFormatter,
    currencyPositionFormatter,
    quantityFormatter,
    numberToWordFormatter,
    translateTypeWithNumber,
    numberFormatter,
    decimalFormatter,
  };

  const printText = t(
    invoiceSettings?.defaultPrintType === "thermal"
      ? "printReceipt"
      : "printPDF",
  );

  const defaultInvoiceStyle = invoiceSettings?.defaultInvoiceStyle;
  const printPageSize = invoiceSettings?.printPageSize;

  const previewInvoiceStyle =
    invoiceSettings?.defaultPrintType === "thermal" ? (
      <ThermalPreviewInvoicePdf
        invoiceSettings={invoiceSettings}
        invoiceDetails={invoiceDetails}
        accountDetail={accountDetail}
        isLoading={isLoading}
        user={user}
      />
    ) : defaultInvoiceStyle.style === "compact" ? (
      <CompactPreviewInvoicePdf
        isLoading={isLoading}
        user={user}
        invoiceSettings={invoiceSettings}
        invoiceDetails={invoiceDetails}
        accountDetail={accountDetail}
      />
    ) : (
      <StandardPreviewInvoicePdf
        user={user}
        invoiceSettings={invoiceSettings}
        invoiceDetails={invoiceDetails}
        accountDetail={accountDetail}
        isLoading={isLoading}
      />
    );

  const translatedInvoiceTypeTitle = t(
    INVOICE_TYPE_TITLE[invoiceDetails?.type],
  );
  return (
    <>
      <NextSeo
        title={t("previewTextFill", { text: translatedInvoiceTypeTitle })}
      />
      <div className="flex flex-col md:flex-row gap-y-4 items-start justify-between md:items-center py-6 px-4 md:px-6 bg-background">
        <div className="flex gap-1 items-center">
          <GoBackButton />
          {isLoading ? (
            <Skeleton className="w-60 h-6 rounded-4" />
          ) : (
            <HeadingLg>
              {translatedInvoiceTypeTitle} #
              {invoiceDetails?.manual_number || invoiceDetails?.number}
            </HeadingLg>
          )}
        </div>
        <div className="flex items-center gap-3">
          {invoiceSettings?.defaultPrintType !== "thermal" && (
            <PDFDownloadLink
              document={
                <BridgeContextProvider value={contextValues}>
                  {previewInvoiceStyle}
                </BridgeContextProvider>
              }
              fileName={`${invoiceDetails?.party_details?.name || t("cash")} ${
                translatedInvoiceTypeTitle
              }.pdf`}
            >
              {({ loading, error }) => (
                <button
                  className={cn(
                    buttonVariants({
                      size: 2,
                      disabled: isLoading || !!loading || !!error,
                    }),
                  )}
                  onClick={() => {
                    mixpanel.trackViewInvoiceAction({ download: true });
                  }}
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
              invoiceDetails={invoiceDetails}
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
            <InvoicePdfActions
              type={invoiceDetails?.type}
              disabled={isLoading || isPaymentMethodsLoading}
              isPdfActions={true}
              paymentMethods={paymentMethods}
              invoiceDetails={invoiceDetails}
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
            {loading || isLoading || error ? (
              <div
                className={cn(
                  "w-[595px] h-[842px] mx-auto bg-surface animate-pulse rounded-3",
                  printPageSize === "a5" && "w-[420px] h-[595px]",
                  printPageSize === "inch3" && "w-[350px] min-h-[400px]",
                  printPageSize === "inch2" && "w-[300px] min-h-[400px]",
                )}
              />
            ) : (
              <div
                className={cn(
                  "w-[595px] min-h-[842px] mx-auto rounded-3 bg-surface",
                  printPageSize === "a5" && "w-[420px] min-h-[595px]",
                  printPageSize === "inch3" && "w-[350px] min-h-[400px]",
                  printPageSize === "inch2" && "w-[300px] min-h-[400px]",
                )}
              >
                <DynamicPdfViewer
                  url={url}
                  pageLoading={false}
                  pageWidth={
                    printPageSize === "a5"
                      ? 420
                      : printPageSize === "inch3"
                        ? 350
                        : printPageSize === "inch2"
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
