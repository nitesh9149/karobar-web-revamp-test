import React from "react";
import { Text, View } from "@react-pdf/renderer";
import { useBridgeContext } from "@/context/bridge-context";
import {
  getFontFamily,
  PDFBodyMd,
  PDFBodySm,
  PDFEllipsis,
  usePDFStyle,
} from "../pdf-components";
import { areDatesEqual } from "@/utils";
import { format } from "date-fns";

export const ReportPDFInfoSection = ({
  title,
  leadingTitleText,
  trailingTitleText,
  fromDate,
  toDate,
  partyName,
  partyPhoneNumber,
  partyAddress,
  children,
}) => {
  const { pdfStyle } = usePDFStyle();
  const { dateFormatter } = useBridgeContext();
  const showSingleDate = areDatesEqual(fromDate, toDate);
  return (
    <View
      style={{
        ...pdfStyle.justifyBetween,
        alignItems: "flex-start",
      }}
    >
      <View style={pdfStyle.reportsLabelValueWrapper}>
        <View
          style={{
            display: "flex",
            gap: 2,
            flexDirection: "row",
            flexWrap: "wrap",
          }}
        >
          {leadingTitleText && <PDFBodyMd>{leadingTitleText}</PDFBodyMd>}
          <PDFBodyMd>{title}</PDFBodyMd>
          {trailingTitleText && <PDFBodyMd>{trailingTitleText}</PDFBodyMd>}
        </View>

        {partyName && (
          <ReportPDFLabelValueDisplay
            width={35}
            label="Party"
            value={partyName}
          />
        )}

        {partyAddress && (
          <ReportPDFLabelValueDisplay
            width={35}
            label="Address"
            value={partyAddress}
          />
        )}

        {partyPhoneNumber && (
          <ReportPDFLabelValueDisplay
            width={35}
            label="Phone No"
            value={partyPhoneNumber}
          />
        )}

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
      <View style={{ ...pdfStyle.reportsLabelValueWrapper, maxWidth: "55%" }}>
        {children}
      </View>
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
            fontSize: 6.4 * scale,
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
          fontSize: 6.4 * scale,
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
  const { dateFormatter, preferences } = useBridgeContext();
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
          <PDFBodySm>{format(new Date(), preferences.timeFormat)}</PDFBodySm>
        </>
      </View>
    </View>
  );
};
