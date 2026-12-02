import {
  lineBreakForNonSpacedCharacter,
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
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";
import {
  VAT_REPORT_TYPE_TITLE,
  getVatReportRowNames,
  isVatPurchaseReport,
} from "./vat-sales-report-section";
import { TRANSACTION_PARTY_NAME_MAP } from "../all-transactions-report/all-transactions-report-section";

// an expense shows its category with its party (if any) on the next line
function getVatReportPDFNames(report, t) {
  const { name, partyName } = getVatReportRowNames(report, t);
  return `${name || PDF_FALLBACK_TEXT}${partyName ? `\n${partyName}` : ""}`;
}

export const VATSalesPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const {
    t,
    country,
    currencyPositionFormatter,
    dateFormatter,
    translateTypeWithNumber,
  } = useBridgeContext();
  const type = pdfProps?.type;
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title={`${t("tax")} ${t(VAT_REPORT_TYPE_TITLE[type])}${type === "purchase" ? `/${t("expense")} ` : ""} ${t("report")}`}
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
          >
            <ReportPDFLabelValueDisplay
              label="taxableAmount"
              value={currencyPositionFormatter(pdfProps?.taxableAmount ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              label="taxAmount"
              value={currencyPositionFormatter(pdfProps?.vatAmount ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              label="totalAmount"
              value={currencyPositionFormatter(pdfProps?.totalAmount ?? 0)}
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="totalTransactions"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t("date")}</PDFTableHead>
              {isVatPurchaseReport(type) ? (
                <PDFTableHead>{t("txnType")}</PDFTableHead>
              ) : (
                <PDFTableHead>{t("invoiceNo")}.</PDFTableHead>
              )}
              <PDFTableHead flexBasis="15%">{t("partyName")}</PDFTableHead>
              {country.enablePan && (
                <PDFTableHead>{t(country.reportPanNumberTerm)}.</PDFTableHead>
              )}
              <PDFTableHead>{t("taxableAmt")}</PDFTableHead>
              <PDFTableHead>{t("taxAmt")}</PDFTableHead>
              <PDFTableHead>{t("totalAmt")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {report?.date
                    ? dateFormatter(report.date, "MMM dd, yyyy")
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                {isVatPurchaseReport(type) ? (
                  <>
                    <PDFTableCell charWidth={15}>
                      {lineBreakForNonSpacedCharacter(
                        translateTypeWithNumber({
                          type: report?.type,
                          number: report?.number,
                          manualNumber: report?.manual_number,
                        }) || PDF_FALLBACK_TEXT,
                      )}
                    </PDFTableCell>
                    <PDFTableCell flexBasis="15%">
                      {getVatReportPDFNames(report, t)}
                    </PDFTableCell>
                  </>
                ) : (
                  <>
                    <PDFTableCell charWidth={15}>
                      {lineBreakForNonSpacedCharacter(
                        report?.manual_number
                          ? report?.manual_number
                          : report?.number || PDF_FALLBACK_TEXT,
                      )}
                    </PDFTableCell>
                    <PDFTableCell flexBasis="15%">
                      {report?.party_name
                        ? report.party_name
                        : TRANSACTION_PARTY_NAME_MAP[pdfProps?.type] ||
                          PDF_FALLBACK_TEXT}
                    </PDFTableCell>
                  </>
                )}
                {country.enablePan && (
                  <PDFTableCell>
                    {report?.pan_number ? report.pan_number : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                )}
                <PDFTableCell>
                  {report?.after_discount_amount
                    ? currencyPositionFormatter(report.after_discount_amount)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.tax_amount
                    ? currencyPositionFormatter(report.tax_amount)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.total
                    ? currencyPositionFormatter(report.total)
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
