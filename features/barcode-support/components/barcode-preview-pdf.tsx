import { BridgeContextProvider } from "@/context/bridge-context";
import { BlobProvider } from "@react-pdf/renderer";
import dynamic from "next/dynamic";
import BarcodePdf from "./barcode-pdf";
import { useRef } from "react";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

const DynamicPdfViewer = dynamic(() => import("./barcode-pdf-viewer"), {
  ssr: false,
});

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
            <div className="w-[794px] aspect-[210/297] mx-auto rounded-3 bg-surface" />
          ) : (
            <div className="w-[794px] aspect-[210/297] mx-auto rounded-3 bg-surface">
              <DynamicPdfViewer url={url} pageLoading={false} pageWidth={794} />
            </div>
          )
        }
      </BlobProvider>
      <iframe ref={targetRef} className="hidden" />
    </>
  );
};

export default BarcodePreviewPdf;
