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
} from "../report-pdf-components";

export const ExpenseCategoryPdf = () => {
  const { pdfStyle } = usePDFStyle();
  return (
    <Document>
      <Page size="A4" style={pdfStyle.page}>
        <View>
          <PDFHeaderSection />
          <ReportPDFSeparator />
          <ReportPDFInfoSection>
            <View style={pdfStyle.flexCol}>
              <Text style={pdfStyle.reportTitle}>Expense Categories</Text>
              <ReportPDFDateInfo label="From" value="20 Mar, 2023" />
              <ReportPDFDateInfo label="To" value="20 Mar, 2023" />
            </View>
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Entries"
            infoValue={20}
            date="2-34-02-01"
          />
          <PDFTable>
            <PDFTableRow>
              <PDFTableHead>Category</PDFTableHead>
              <PDFTableHead>Total Transactions</PDFTableHead>
              <PDFTableHead>Total Amount</PDFTableHead>
            </PDFTableRow>
            {Array.from({ length: 4 }).map((_, i) => (
              <PDFTableRow key={i}>
                <PDFTableCell>
                  Category asndans ashda kjadsna jasjdjas asdk{i}
                </PDFTableCell>
                <PDFTableCell>2000{i}</PDFTableCell>
                <PDFTableCell>100{i}</PDFTableCell>
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
