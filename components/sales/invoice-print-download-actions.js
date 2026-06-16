import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { pdf } from "@react-pdf/renderer";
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
 * longer part of the sales-invoices list-page bundle.
 *
 * The PDF is generated on demand via `pdf().toBlob()` on click rather than with
 * eager `BlobProvider` + `PDFDownloadLink`: rendering both documents at once kicks
 * off two concurrent react-pdf passes on the shared yoga-layout WASM engine, which
 * race during init and throw "BindingError: Expected null or instance of Config".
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
  const [isGeneratingPrint, setIsGeneratingPrint] = useState(false);
  const [isGeneratingDownload, setIsGeneratingDownload] = useState(false);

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

  // Build the PDF document only when the user asks for it.
  const buildPdfDocument = () => (
    <BridgeContextProvider value={contextValues}>
      {previewInvoiceStyle}
    </BridgeContextProvider>
  );

  const handlePrint = (url) => {
    if (url) {
      const iframe = targetRef.current;
      iframe.src = url;
      iframe.onload = () => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        URL.revokeObjectURL(url);
      };
    }
  };

  const handlePrintClick = async () => {
    if (isGeneratingPrint) return;
    try {
      setIsGeneratingPrint(true);
      const blob = await pdf(buildPdfDocument()).toBlob();
      handlePrint(URL.createObjectURL(blob));
      mixpanel.trackViewTransactionAction({ type, print: true });
    } finally {
      setIsGeneratingPrint(false);
    }
  };

  const handleDownloadClick = async () => {
    if (isGeneratingDownload) return;
    try {
      setIsGeneratingDownload(true);
      const blob = await pdf(buildPdfDocument()).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${invoiceDetails?.party_details?.name || "Cash"} ${
        INVOICE_TYPE_TITLE[invoiceDetails?.type]
      }.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      mixpanel.trackViewTransactionAction({ type, download: true });
    } finally {
      setIsGeneratingDownload(false);
    }
  };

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
        <button
          className={cn(
            buttonVariants({
              size: 2,
              intent: "outline",
              disabled: isLoading || isGeneratingPrint,
              className: "cursor-pointer",
            }),
          )}
          onClick={handlePrintClick}
        >
          <span>
            <PrintIcon />
          </span>
          {t("printPDF")}
        </button>
      )}

      {invoiceSettings?.defaultPrintType !== "thermal" && (
        <button
          onClick={handleDownloadClick}
          className={cn(
            buttonVariants({
              size: 2,
              disabled: isLoading || isGeneratingDownload,
            }),
          )}
        >
          <span>
            <DownloadIcon />
          </span>
          {t("downloadPDF")}
        </button>
      )}
      <iframe ref={targetRef} className="hidden" />
    </>
  );
};

export { InvoicePrintDownloadActions };
export default InvoicePrintDownloadActions;
