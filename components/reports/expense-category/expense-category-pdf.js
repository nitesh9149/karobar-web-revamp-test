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
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";

export const ExpenseCategoryPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { currencyPositionFormatter, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection>
            <View style={pdfStyle.reportsLabelValueWrapper}>
              <Text style={pdfStyle.reportTitle}>Expense Categories</Text>
              <ReportPDFLabelValueDisplay
                label="From"
                type="date"
                value={
                  pdfProps?.fromDate ? dateFormatter(pdfProps.fromDate) : null
                }
              />
              <ReportPDFLabelValueDisplay
                label="To"
                type="date"
                value={pdfProps?.toDate ? dateFormatter(pdfProps.toDate) : null}
              />
            </View>
            <View style={pdfStyle.reportsLabelValueWrapper}>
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
            </View>
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Entries"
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
