import { DownloadIcon, PrintIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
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
import { useRef } from "react";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { BridgeContextProvider } from "@/context/bridge-context";
import mixpanel from "@/lib/mixpanel";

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
  const targetRef = useRef<HTMLIFrameElement>(null);
  const loadedUrlRef = useRef<string | null>(null);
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

  const handlePrint = (url: string | null) => {
    if (!url) return;
    const iframe = targetRef.current;
    if (!iframe) return;

    const triggerPrint = () => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    };

    // The blob URL is stable while the dialog stays open. Once the iframe
    // has loaded it, re-assigning the same src won't fire `onload` again,
    // so print directly instead of waiting for a load that never happens.
    if (loadedUrlRef.current === url) {
      triggerPrint();
      return;
    }

    iframe.onload = () => {
      loadedUrlRef.current = url;
      triggerPrint();
    };
    if (iframe.src !== url) {
      iframe.src = url;
    }
  };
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
              {({ url, loading, error }) => {
                const disabled = loading || !!error;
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
                    <button
                      type="button"
                      disabled={disabled}
                      className={cn(
                        buttonVariants({
                          disabled,
                          className: "cursor-pointer",
                        }),
                      )}
                      onClick={() => {
                        handlePrint(url);
                        mixpanel.trackViewTransactionAction({
                          type: "barcode",
                          print: true,
                        });
                      }}
                    >
                      <span>
                        <PrintIcon />
                      </span>
                      {t("printBarcode")}
                    </button>
                  </>
                );
              }}
            </BlobProvider>
          </DialogFooterBordered>
          <iframe ref={targetRef} className="hidden" />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}
export { BarcodePrintPreviewDialog };
