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
import { SALES_TYPE_TITLE_MAP } from "./sales-report-section";

export const SalesPdf = ({ reports, pdfProps }) => {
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
              <Text style={pdfStyle.reportTitle}>
                {SALES_TYPE_TITLE_MAP[pdfProps?.type]} Report
              </Text>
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
            <View style={pdfStyle.flexCol}>
              <ReportPDFLabelValueDisplay
                label="Received"
                value={pdfProps?.received}
              />
              <ReportPDFLabelValueDisplay
                label="Unpaid"
                value={pdfProps?.unpaid}
              />
              <ReportPDFLabelValueDisplay
                label="Total Sales"
                color="dark"
                value={pdfProps?.totalAmount}
              />
            </View>
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle={`Total ${SALES_TYPE_TITLE_MAP[pdfProps?.type]}`}
            infoValue={pdfProps?.totalTransactions}
          />
          <PDFTable>
            <PDFTableRow>
              <PDFTableHead>Date</PDFTableHead>
              <PDFTableHead>Party Name</PDFTableHead>
              <PDFTableHead>Invoice No.</PDFTableHead>
              <PDFTableHead>Total</PDFTableHead>
              <PDFTableHead>
                {pdfProps?.type === "sale" ||
                pdfProps?.type === "purchase-return"
                  ? "Received"
                  : "Paid"}
              </PDFTableHead>
              <PDFTableHead>Balance</PDFTableHead>
            </PDFTableRow>
            {reports?.length > 0 &&
              reports.map((report) => (
                <PDFTableRow key={report.idx}>
                  <PDFTableCell>
                    {report?.date
                      ? dateFormatter(report.date, "MMM dd, yyyy")
                      : null}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.party_details?.name || PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.number || PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {currencyPositionFormatter(report?.total_amount ?? 0)}
                  </PDFTableCell>
                  <PDFTableCell>
                    {currencyPositionFormatter(report?.balance_amount ?? 0)}
                  </PDFTableCell>
                  <PDFTableCell>
                    {currencyPositionFormatter(report?.used_amount ?? 0)}
                  </PDFTableCell>
                </PDFTableRow>
              ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
