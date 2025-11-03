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
import { Document, Page, View } from "@react-pdf/renderer";
import React from "react";
import {
  ReportPDFLabelValueDisplay,
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";

export const ExpenseTransactionPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, currencyPositionFormatter, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a4" ? "A4" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
            title={`${t(pdfProps.type)} ${t("report")}`}
          >
            <ReportPDFLabelValueDisplay
              label="category"
              value={pdfProps?.category}
            />
            <ReportPDFLabelValueDisplay
              color="dark"
              weight="500"
              label="totalAmount"
              value={currencyPositionFormatter(pdfProps?.totalAmount ?? 0)}
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle={`${t("total")} ${t("entries")}`}
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>
                {t(pdfProps?.type === "income" ? "incNo" : "expNo")} .
              </PDFTableHead>
              <PDFTableHead>{t("category")}</PDFTableHead>
              <PDFTableHead>{t("date")}</PDFTableHead>
              <PDFTableHead>{t("paymentMode")}</PDFTableHead>
              <PDFTableHead>{t("totalAmount")}</PDFTableHead>
              <PDFTableHead>{t("notesSlashRemarks")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.length > 0 &&
              reports.map((report) => (
                <PDFTableRow key={report.idx}>
                  <PDFTableCell charWidth={22}>
                    {lineBreakForNonSpacedCharacter(
                      report?.manual_number
                        ? report?.manual_number
                        : report?.number || PDF_FALLBACK_TEXT,
                    )}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.category_title || PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.date
                      ? dateFormatter(report.date)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.from_account_name || PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {currencyPositionFormatter(report?.total_amount ?? 0)}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.note || PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                </PDFTableRow>
              ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
