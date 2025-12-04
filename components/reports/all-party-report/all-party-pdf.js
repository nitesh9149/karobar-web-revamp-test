import {
  PDF_FALLBACK_TEXT,
  PDFHeaderSection,
  PDFTable,
  PDFTableCell,
  PDFTableHead,
  PDFTableHeaderRow,
  PDFTableRow,
  usePDFStyle,
} from "@/components/pdf-components";
import { Document, Page, Text, View } from "@react-pdf/renderer";
import React from "react";
import {
  ReportPDFLabelValueDisplay,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";

export const AllPartyPdf = ({ reports, pdfProps, partyCategory }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, currencyPositionFormatter, country } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <View
            style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}
          >
            <View style={pdfStyle.reportsLabelValueWrapper}>
              <Text style={pdfStyle.reportTitle}>{t("allPartyReport")}</Text>
              <ReportPDFLabelValueDisplay
                label="partyType"
                value={pdfProps?.partyType}
              />
              <ReportPDFLabelValueDisplay
                label="dueType"
                value={pdfProps?.dueType}
              />
              {partyCategory && (
                <ReportPDFLabelValueDisplay
                  label="partyCategory"
                  value={pdfProps?.partyCategoryName}
                />
              )}
            </View>
            <View style={pdfStyle.reportsLabelValueWrapper}>
              <ReportPDFLabelValueDisplay
                width="75"
                color="dark"
                label={`${t("receivable")} ${t("amount")}`}
                value={currencyPositionFormatter(pdfProps?.receivable ?? 0)}
              />
              <ReportPDFLabelValueDisplay
                width="75"
                color="dark"
                label={`${t("payable")} ${t("amount")}`}
                value={currencyPositionFormatter(
                  Math.abs(pdfProps?.payable ?? 0),
                )}
              />
            </View>
          </View>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle={t("totalTransactions")}
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead flexValue="1 1 28%">{t("partyName")}</PDFTableHead>
              <PDFTableHead>
                {country?.code === "ph" ? t("phoneNumber") : t("contact")}
              </PDFTableHead>
              <PDFTableHead>{t("receivable")}</PDFTableHead>
              <PDFTableHead>{t("payable")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell flexValue="1 1 28%">
                  {report?.name || PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.phone_number || PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.amount > 0
                    ? currencyPositionFormatter(report?.amount ?? 0)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.amount < 0
                    ? currencyPositionFormatter(Math.abs(report?.amount ?? 0))
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
