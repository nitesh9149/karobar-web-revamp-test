import { BridgeContextProvider } from "@/context/bridge-context";
import { BlobProvider } from "@react-pdf/renderer";
import dynamic from "next/dynamic";
import BarcodePdf, { TWO_LABEL_COLUMN_GAP_MM } from "./barcode-pdf";
import { useMemo, useRef } from "react";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

const DynamicPdfViewer = dynamic(() => import("./barcode-pdf-viewer"), {
  ssr: false,
});

// Label printer paper sizes (width x height in mm)
const LABEL_PRINTER_SIZES: Record<
  string,
  { width: number; height: number; isLabelPrinter: boolean }
> = {
  "2_labels": {
    width: 100 + TWO_LABEL_COLUMN_GAP_MM,
    height: 25,
    isLabelPrinter: true,
  },
  "1_label": { width: 100, height: 50, isLabelPrinter: true },
  "1_label_large": { width: 50, height: 25, isLabelPrinter: true },
  "2_labels_small": {
    width: 76 + TWO_LABEL_COLUMN_GAP_MM,
    height: 25,
    isLabelPrinter: true,
  },
};

const BarcodePreviewPdf = ({ includeOptions, selectedPaperSize, items }) => {
  const targetRef = useRef(null);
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

  const labelConfig = LABEL_PRINTER_SIZES[selectedPaperSize];
  const isLabelPrinter = labelConfig?.isLabelPrinter ?? false;

  // Calculate preview dimensions
  const previewStyles = useMemo(() => {
    if (isLabelPrinter) {
      const { width, height } = labelConfig;
      // Scale up for better visibility in preview (max width 400px)
      const scale = Math.min(400 / width, 6);
      return {
        width: width * scale,
        aspectRatio: `${width}/${height}`,
      };
    }
    // A4 default
    return {
      width: 794,
      aspectRatio: "210/297",
    };
  }, [selectedPaperSize, isLabelPrinter, labelConfig]);

  return (
    <>
      <BlobProvider
        document={
          <BridgeContextProvider value={contextValues}>
            <BarcodePdf />
          </BridgeContextProvider>
        }
      >
        {({ url, loading, error }) =>
          loading || error ? (
            <div
              className="mx-auto rounded-3 bg-surface"
              style={{
                width: previewStyles.width,
                aspectRatio: previewStyles.aspectRatio,
              }}
            />
          ) : (
            <div
              className="mx-auto rounded-3 bg-surface"
              style={{
                width: previewStyles.width,
                aspectRatio: previewStyles.aspectRatio,
              }}
            >
              <DynamicPdfViewer
                url={url}
                pageLoading={false}
                pageWidth={previewStyles.width}
              />
            </div>
          )
        }
      </BlobProvider>
      <iframe ref={targetRef} className="hidden" />
    </>
  );
};

export default BarcodePreviewPdf;
