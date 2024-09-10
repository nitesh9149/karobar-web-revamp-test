import React, { useRef } from "react";
import {
  BlobProvider,
  PDFDownloadLink,
  PDFViewer,
  Text,
  View,
} from "@react-pdf/renderer";
import {
  BridgeContextProvider,
  useBridgeContext,
} from "@/context/bridge-context";
import { buttonVariants } from "../ui/button";
import { DownloadIcon, PrintIcon } from "../icons";
import { useUserStore } from "@/stores/user";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useNumberToWordFormatter } from "@/hooks/use-number-to-words-formatter";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import {
  getFontFamily,
  PDFBodySm,
  PDFEllipsis,
  PDFStyleFn,
  usePDFStyle,
} from "../pdf-components";
import { areDatesEqual, cn } from "@/utils";
import { format } from "date-fns";

export const DemoPDFViewer = ({ children }) => {
  const preferences = useUserStore((state) => state.preferences);
  const dateFormatter = useDateFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  const { business, invoiceSettings } = useBusinessStore(
    useShallow((state) => ({
      business: state.business,
      invoiceSettings: state.settings.invoiceSettings,
    }))
  );
  return (
    <PDFViewer style={{ width: 700, height: 900 }}>
      <BridgeContextProvider
        value={{
          preferences,
          business,
          invoiceSettings,
          numberToWordFormatter,
          currencyPositionFormatter,
          dateFormatter,
        }}
      >
        {children}
      </BridgeContextProvider>
    </PDFViewer>
  );
};

export const ReportPdfDownloadLink = ({
  children,
  fileName = "test.pdf",
  disabled,
}) => {
  const preferences = useUserStore((state) => state.preferences);
  const dateFormatter = useDateFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  const { business, invoiceSettings } = useBusinessStore(
    useShallow((state) => ({
      business: state.business,
      invoiceSettings: state.settings.invoiceSettings,
    }))
  );
  return (
    <PDFDownloadLink
      document={
        <BridgeContextProvider
          value={{
            preferences,
            business,
            invoiceSettings,
            numberToWordFormatter,
            currencyPositionFormatter,
            dateFormatter,
          }}
        >
          {children}
        </BridgeContextProvider>
      }
      fileName={fileName}
    >
      {({ loading, error }) => (
        <button
          className={cn(
            buttonVariants({
              size: 2,
              disabled: disabled || !!loading || !!error,
            })
          )}
        >
          <span>
            <DownloadIcon />
          </span>
          Download PDF
        </button>
      )}
    </PDFDownloadLink>
  );
};

export const ReportPDFPrint = ({ children, disabled = false }) => {
  const preferences = useUserStore((state) => state.preferences);
  const dateFormatter = useDateFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  const { business, invoiceSettings } = useBusinessStore(
    useShallow((state) => ({
      business: state.business,
      invoiceSettings: state.settings.invoiceSettings,
    }))
  );
  const printRef = useRef();

  const handlePrint = (url) => {
    const iframe = printRef.current;
    iframe.src = url;
    iframe.onload = () => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    };
  };
  return (
    <>
      <iframe ref={printRef} className="hidden" />
      <BlobProvider
        document={
          <BridgeContextProvider
            value={{
              preferences,
              business,
              invoiceSettings,
              numberToWordFormatter,
              currencyPositionFormatter,
              dateFormatter,
            }}
          >
            {children}
          </BridgeContextProvider>
        }
      >
        {({ url, loading, error }) => (
          <button
            className={cn(
              buttonVariants({
                size: 2,
                intent: "outline",
                disabled: disabled || !!loading || !!error,
                className: "cursor-pointer",
              })
            )}
            onClick={() => handlePrint(url)}
          >
            <span>
              <PrintIcon />
            </span>
            Print PDF
          </button>
        )}
      </BlobProvider>
    </>
  );
};

export const ReportPDFInfoSection = ({ title, fromDate, toDate, children }) => {
  const { pdfStyle } = usePDFStyle();
  const { dateFormatter } = useBridgeContext();
  const showSingleDate = areDatesEqual(fromDate, toDate);
  return (
    <View style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}>
      <View style={pdfStyle.reportsLabelValueWrapper}>
        <Text style={pdfStyle.reportTitle}>{title}</Text>
        <ReportPDFLabelValueDisplay
          label={showSingleDate || !toDate ? "Date" : "From"}
          type="date"
          value={fromDate ? dateFormatter(fromDate) : null}
        />
        {!showSingleDate && (
          <ReportPDFLabelValueDisplay
            label="To"
            type="date"
            value={toDate ? dateFormatter(toDate) : null}
          />
        )}
      </View>
      <View style={pdfStyle.reportsLabelValueWrapper}>{children}</View>
    </View>
  );
};

export const ReportPDFLabelValueDisplay = ({
  label,
  value,
  weight = 400,
  width = 55,
  color = "light",
  type,
}) => {
  const { pdfStyle, scale } = usePDFStyle();
  const labelFontFamily = getFontFamily(label);
  const valueFontFamily = getFontFamily(value);

  if (value === null || value === undefined || value === "") return null;
  return (
    <View style={pdfStyle.flexRow}>
      <View style={{ width: type === "date" ? 35 * scale : width * scale }}>
        <Text
          style={{
            ...pdfStyle.bodySm,
            fontSize: 7 * scale,
            weight,
            color: color === "light" ? "#65636d" : "#211f26",
            fontFamily: labelFontFamily,
          }}
        >
          {label}:
        </Text>
      </View>
      <Text
        style={{
          ...pdfStyle.bodySm,
          fontSize: 7 * scale,
          weight,
          color: color === "light" ? "#65636d" : "#211f26",
          maxWidth: 100 * scale,
          fontFamily: valueFontFamily,
        }}
      >
        {value}
      </Text>
    </View>
  );
};

export const ReportPDFSeparator = () => {
  const { scale } = usePDFStyle();
  return (
    <View
      style={{
        width: "100%",
        height: 1,
        marginTop: 8 * scale,
        marginBottom: 8 * scale,
        backgroundColor: "#E6E3E9",
      }}
    ></View>
  );
};

export const ReportPDFTableInfo = ({ infoTitle, infoValue }) => {
  const { pdfStyle, scale } = usePDFStyle();
  const { dateFormatter } = useBridgeContext();
  return (
    <View style={{ ...pdfStyle.justifyBetween, marginBottom: 8 }}>
      <View style={{ ...pdfStyle.flexRow, gap: 4 }}>
        <Text
          style={{ ...pdfStyle.bodySm, fontSize: 7 * scale, color: "#211f26" }}
        >
          {infoTitle}:
        </Text>
        <PDFBodySm>{infoValue}</PDFBodySm>
      </View>
      <View style={{ ...pdfStyle.flexRow, gap: 4 }}>
        <Text
          style={{ ...pdfStyle.bodySm, fontSize: 7 * scale, color: "#211f26" }}
        >
          Report Generated on
        </Text>
        <>
          <PDFBodySm>{dateFormatter(new Date())}</PDFBodySm>
          <PDFEllipsis />
          <PDFBodySm>{format(new Date(), "h:mm a")}</PDFBodySm>
        </>
      </View>
    </View>
  );
};
