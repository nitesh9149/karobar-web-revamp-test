import { DownloadIcon, PrintIcon } from "@/components/icons";
import { ButtonWithLoader, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import BarcodePreviewPdf from "./barcode-preview-pdf";
import BarcodePdf from "./barcode-pdf";
import { BlobProvider } from "@react-pdf/renderer";
import { cn } from "@/utils";
import { useEffect, useRef } from "react";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { BridgeContextProvider } from "@/context/bridge-context";
import mixpanel from "@/lib/mixpanel";

const printFrame = (iframe: HTMLIFrameElement) => {
  iframe.contentWindow?.focus();
  iframe.contentWindow?.print();
};

function BarcodePdfActions({
  url,
  loading,
  error,
  selectedPaperSize,
}: {
  url: string | null;
  loading: boolean;
  error: Error | null;
  selectedPaperSize: string;
}) {
  const { t } = useTranslation();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const loadedUrlRef = useRef<string | null>(null);
  const printOnLoadRef = useRef(false);
  const disabled = loading || !!error;

  // Load each generated PDF into the iframe as soon as it exists, not on
  // click. Safari fires the iframe's `load` before its PDF viewer has
  // finished reading the document, so printing straight from `onload` shows
  // a blank page; preloaded, the PDF is ready by the time Print is clicked.
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!url || !iframe) return;

    iframe.onload = () => {
      loadedUrlRef.current = url;
      if (printOnLoadRef.current) {
        printOnLoadRef.current = false;
        printFrame(iframe);
      }
    };
    // When the browser downloads PDFs instead of showing them, preloading
    // would start a download, so leave loading to the Print click.
    if (navigator.pdfViewerEnabled !== false) {
      iframe.src = url;
    }
  }, [url]);

  const handlePrint = () => {
    const iframe = iframeRef.current;
    if (!url || !iframe) return;

    if (loadedUrlRef.current === url) {
      printFrame(iframe);
      return;
    }
    // Clicked before the PDF finished loading: print once it has
    printOnLoadRef.current = true;
    if (iframe.src !== url) {
      iframe.src = url;
    }
  };

  return (
    <>
      <a
        href={!disabled && url ? url : undefined}
        download={`barcode-labels-${selectedPaperSize}.pdf`}
        aria-disabled={disabled}
        onClick={() => {
          if (disabled) return;
          mixpanel.trackViewTransactionAction({
            type: "barcode",
            download: true,
          });
        }}
        className={cn(
          buttonVariants({
            intent: "outline",
            disabled,
          }),
        )}
      >
        <span>
          <DownloadIcon />
        </span>
        {t("download")}
      </a>
      <ButtonWithLoader
        disabled={!!error}
        disabledAndLoading={loading}
        className="cursor-pointer"
        onClick={() => {
          handlePrint();
          mixpanel.trackViewTransactionAction({
            type: "barcode",
            print: true,
          });
        }}
      >
        <span className="flex items-center gap-x-2">
          <PrintIcon />
          {t("printBarcode")}
        </span>
      </ButtonWithLoader>
      {/* Invisible rather than display:none — WebKit can skip rendering work
          for display:none frames, which would undo the preloading above */}
      <iframe ref={iframeRef} className="invisible absolute h-0 w-0 border-0" />
    </>
  );
}

function BarcodePrintPreviewDialog({
  children,
  items,
  includeOptions,
  selectedPaperSize,
  pagesNeeded,
}: {
  children: React.ReactNode;
  items: any[];
  includeOptions: {
    includeBusinessName: boolean;
    includeItemName: boolean;
    includePrice: boolean;
    includeMRP: boolean;
    includeCurrency: boolean;
  };
  selectedPaperSize: string;
  pagesNeeded: number;
}) {
  const { t } = useTranslation();
  const { business } = useBusinessStore();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const contextValues = {
    t,
    business,
    currencyPositionFormatter,
    includeOptions,
    selectedPaperSize,
    items,
  };

  const BarcodePreview = (
    <BarcodePreviewPdf
      includeOptions={includeOptions}
      selectedPaperSize={selectedPaperSize}
      items={items}
    />
  );

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        className="max-w-[870px]"
        title={`${t("barcodePrintPreview")} - ${pagesNeeded > 1 ? t("pages", { noOfPages: pagesNeeded }) : t("page", { noOfPages: pagesNeeded })}`}
      >
        <div>
          <DialogContentBorderedScrollableArea>
            {BarcodePreview}
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            <BlobProvider
              document={
                <BridgeContextProvider value={contextValues}>
                  <BarcodePdf />
                </BridgeContextProvider>
              }
            >
              {({ url, loading, error }) => (
                <BarcodePdfActions
                  url={url}
                  loading={loading}
                  error={error}
                  selectedPaperSize={selectedPaperSize}
                />
              )}
            </BlobProvider>
          </DialogFooterBordered>
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}
export { BarcodePrintPreviewDialog };
