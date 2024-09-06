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

export const DiscountPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { currencyPositionFormatter, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title="Discount Report"
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
          >
            <ReportPDFLabelValueDisplay
              label="Total Sales Discount"
              value={pdfProps?.totalSalesDiscount}
            />
            <ReportPDFLabelValueDisplay
              label="Total Purchase Discount"
              value={pdfProps?.totalPurchaseDiscount}
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Entries"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>Party Name</PDFTableHead>
              <PDFTableHead>Total Sales Discount</PDFTableHead>
              <PDFTableHead>Total Purchase Discount</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>{report?.name || PDF_FALLBACK_TEXT}</PDFTableCell>
                <PDFTableCell>
                  {report?.sale_discount
                    ? currencyPositionFormatter(report.sale_discount)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.purchase_discount
                    ? currencyPositionFormatter(report.purchase_discount)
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
