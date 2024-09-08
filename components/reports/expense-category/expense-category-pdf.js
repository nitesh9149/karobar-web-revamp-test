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
  const { currencyPositionFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title="Expense Categories"
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
          >
            <ReportPDFLabelValueDisplay
              label="Total Amount"
              color="dark"
              weight="500"
              value={
                pdfProps?.totalAmount
                  ? currencyPositionFormatter(pdfProps.totalAmount)
                  : null
              }
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Category"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>Category</PDFTableHead>
              <PDFTableHead>Total Transactions</PDFTableHead>
              <PDFTableHead>Total Amount</PDFTableHead>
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
