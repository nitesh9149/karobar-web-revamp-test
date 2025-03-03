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
import { Document, Page, View } from "@react-pdf/renderer";
import React from "react";
import {
  ReportPDFLabelValueDisplay,
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";

export const ExpenseCategoryPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, currencyPositionFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            toDate={pdfProps?.toDate}
            fromDate={pdfProps?.fromDate}
            title={t("expenseCategories")}
          >
            <ReportPDFLabelValueDisplay
              color="dark"
              weight="500"
              label={t("totalAmount")}
              value={currencyPositionFormatter(pdfProps?.totalAmount ?? 0)}
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle={t("totalCategory")}
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t("category")}</PDFTableHead>
              <PDFTableHead>{t("totalTransactions")}</PDFTableHead>
              <PDFTableHead>{t("totalAmount")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>{report?.name || PDF_FALLBACK_TEXT}</PDFTableCell>
                <PDFTableCell>{report?.total_transactions ?? 0}</PDFTableCell>
                <PDFTableCell>
                  {currencyPositionFormatter(report?.total_amount ?? 0)}
                </PDFTableCell>
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
