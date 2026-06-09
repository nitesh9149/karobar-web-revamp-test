import { useRef } from "react";
import dynamic from "next/dynamic";
import { BlobProvider, PDFDownloadLink } from "@react-pdf/renderer";
import {
  CompactPreviewInvoicePdf,
  StandardPreviewInvoicePdf,
  ThermalPreviewInvoicePdf,
} from "./preview-invoice-sales-purchase-pdf";
import { BridgeContextProvider } from "@/context/bridge-context";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/utils";
import { DownloadIcon, PrintIcon } from "@/components/icons";
import mixpanel from "@/lib/mixpanel";
import { INVOICE_TYPE_TITLE } from "./create-edit-invoice-form";

// ReceiptPrinter pulls in jsprintmanager (~280 KB); load it only when printing.
const ThermalPrinterButton = dynamic(
  () => import("@/components/ReceiptPrinter"),
  {
    ssr: false,
  },
);

/**
 * Print / download buttons for an invoice. Extracted from `sales-table.js` so the
 * heavy `@react-pdf/renderer` cluster (~2 MB) it depends on is only loaded when the
 * invoice detail dialog is opened — it is dynamically imported there and is no
 * longer part of the sales-invoices list-page bundle. Logic is unchanged.
 */
const InvoicePrintDownloadActions = ({
  type,
  isQuotation,
  invoiceDetails,
  invoiceSettings,
  isLoading,
  business,
  user,
  accountDetail,
  contextValues,
}) => {
  const { t } = contextValues;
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

  const defaultInvoiceStyle = invoiceSettings?.defaultInvoiceStyle;

  const previewInvoiceStyle =
    invoiceSettings?.defaultPrintType === "thermal" && !isQuotation ? (
      <ThermalPreviewInvoicePdf
        user={user}
        invoiceSettings={invoiceSettings}
        invoiceDetails={invoiceDetails}
        accountDetail={accountDetail}
        isLoading={isLoading}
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

  return (
    <>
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
                  disabled: isLoading || loading || !!error,
                  className: "cursor-pointer",
                }),
              )}
              onClick={() => {
                handlePrint(url);
                mixpanel.trackViewTransactionAction({
                  type,
                  print: true,
                });
              }}
            >
              <span>
                <PrintIcon />
              </span>
              {t("printPDF")}
            </button>
          )}
        </BlobProvider>
      )}

      {invoiceSettings?.defaultPrintType !== "thermal" && (
        <PDFDownloadLink
          document={
            <BridgeContextProvider value={contextValues}>
              {previewInvoiceStyle}
            </BridgeContextProvider>
          }
          fileName={`${invoiceDetails?.party_details?.name || "Cash"} ${
            INVOICE_TYPE_TITLE[invoiceDetails?.type]
          }.pdf`}
        >
          {({ loading, error }) => (
            <button
              onClick={() => {
                mixpanel.trackViewTransactionAction({
                  type,
                  download: true,
                });
              }}
              className={cn(
                buttonVariants({
                  size: 2,
                  disabled: isLoading || loading || !!error,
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
      <iframe ref={targetRef} className="hidden" />
    </>
  );
};

export { InvoicePrintDownloadActions };
export default InvoicePrintDownloadActions;
