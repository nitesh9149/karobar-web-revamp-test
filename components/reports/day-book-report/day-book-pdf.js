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

export const DaybookPdf = ({ reports, pdfProps }) => {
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
              <Text style={pdfStyle.reportTitle}>Day Book Report</Text>
              <ReportPDFLabelValueDisplay
                label="Date"
                type="date"
                value={dateFormatter(new Date())}
              />
            </View>
            <View style={pdfStyle.flexCol}>
              <ReportPDFLabelValueDisplay
                label="Money In"
                value={
                  pdfProps?.moneyIn
                    ? currencyPositionFormatter(pdfProps.moneyIn)
                    : null
                }
              />
              <ReportPDFLabelValueDisplay
                label="Money Out"
                value={
                  pdfProps?.moneyOut
                    ? currencyPositionFormatter(pdfProps.moneyOut)
                    : null
                }
              />
              <ReportPDFLabelValueDisplay
                label="Total Amount"
                color="dark"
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
            infoTitle="Total Transactions"
            infoValue={pdfProps?.count}
          />
          <PDFTable>
            <PDFTableRow>
              <PDFTableHead>Txn Type</PDFTableHead>
              <PDFTableHead>Party Name</PDFTableHead>
              <PDFTableHead>Total Amount</PDFTableHead>
              <PDFTableHead>Money In</PDFTableHead>
              <PDFTableHead>Money Out</PDFTableHead>
            </PDFTableRow>
            {reports?.length > 0 &&
              reports.map((report) => (
                <PDFTableRow key={report.idx}>
                  <PDFTableCell>
                    {report?.type_name || PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.party_details?.name || PDF_FALLBACK_TEXT}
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
