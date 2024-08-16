import {
  PDF_FALLBACK_TEXT,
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
  ReportPDFLabelValueDisplay,
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";

export const ExpenseTransactionPdf = ({
  reports,
  totalAmount,
  category,
  dateRange,
}) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { currencyPositionFormatter, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a4" ? "A4" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection />
          <ReportPDFSeparator />
          <ReportPDFInfoSection>
            <View style={pdfStyle.flexCol}>
              <Text style={pdfStyle.reportTitle}>Expense Report</Text>
              <ReportPDFLabelValueDisplay
                label="From"
                type="date"
                value={dateRange?.from ? dateFormatter(dateRange.from) : null}
              />
              <ReportPDFLabelValueDisplay
                label="To"
                type="date"
                value={dateRange?.to ? dateFormatter(dateRange.to) : null}
              />
            </View>
            <View style={pdfStyle.flexCol}>
              <ReportPDFLabelValueDisplay
                label="Category"
                color="dark"
                value={category}
              />
              <ReportPDFLabelValueDisplay
                label="Total Amount"
                color="dark"
                value={totalAmount}
              />
            </View>
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Entries"
            infoValue={reports?.length ?? 0}
          />
          <PDFTable>
            <PDFTableRow>
              <PDFTableHead>Date</PDFTableHead>
              <PDFTableHead>Category</PDFTableHead>
              <PDFTableHead>Notes / Remarks</PDFTableHead>
              <PDFTableHead>Amount</PDFTableHead>
            </PDFTableRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {" "}
                  {formatDate(report.date, "MMM dd, yyyy")}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.category_name || PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>{report?.note || PDF_FALLBACK_TEXT}</PDFTableCell>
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
