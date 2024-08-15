import {
  PDFHeaderSection,
  PDFTable,
  PDFTableCell,
  PDFTableHead,
  PDFTableRow,
  usePDFStyle,
} from "@/components/pdf-components";
import { Document, Page, Text, View } from "@react-pdf/renderer";
import React from "react";
import {
  ReportPDFDateInfo,
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";

export const ExpenseCategoryPdf = ({ reports, totalAmount, dateRange }) => {
  const { pdfStyle, scale } = usePDFStyle();
  const { currencyPositionFormatter, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={scale === 1 ? "A4" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection />
          <ReportPDFSeparator />
          <ReportPDFInfoSection>
            <View style={pdfStyle.flexCol}>
              <Text style={pdfStyle.reportTitle}>Expense Categories</Text>
              <ReportPDFDateInfo
                label="From"
                value={dateRange?.from ? dateFormatter(dateRange.from) : null}
              />
              <ReportPDFDateInfo
                label="To"
                value={dateRange?.to ? dateFormatter(dateRange.to) : null}
              />
            </View>
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Amount"
            infoValue={totalAmount}
          />
          <PDFTable>
            <PDFTableRow>
              <PDFTableHead>Category</PDFTableHead>
              <PDFTableHead>Total Transactions</PDFTableHead>
              <PDFTableHead>Total Amount</PDFTableHead>
            </PDFTableRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>{report?.name || PDF_FALLBACK_TEXT}</PDFTableCell>
                <PDFTableCell>{report?.total_transactions ?? 0}</PDFTableCell>
                <PDFTableCell>
                  {currencyPositionFormatter(report?.totalAmount ?? 0)}
                </PDFTableCell>
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
