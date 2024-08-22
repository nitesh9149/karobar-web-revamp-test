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
  ReportPDFInfoSection,
  ReportPDFLabelValueDisplay,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";

export const PartyStatementPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { currencyPositionFormatter, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection />
          <ReportPDFSeparator />
          <ReportPDFInfoSection>
            <View style={pdfStyle.flexCol}>
              <Text style={pdfStyle.reportTitle}>
                Party Statement of {pdfProps?.partyName}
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
                label="Total Sales( Sales - Sales Return)"
                value={pdfProps?.totalSales}
              />
              <ReportPDFLabelValueDisplay
                label="Total Purchases( Purchase - Purchase Return)"
                value={pdfProps?.totalPurchases}
              />
              <ReportPDFLabelValueDisplay
                label="Money In"
                value={pdfProps?.moneyIn}
              />
              <ReportPDFLabelValueDisplay
                label="Money Out"
                value={pdfProps?.moneyOut}
              />
              <ReportPDFLabelValueDisplay
                label="Closing Balance"
                color="dark"
                value={pdfProps?.balance}
              />
            </View>
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Transactions"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableRow>
              <PDFTableHead>Date</PDFTableHead>
              <PDFTableHead>Particular</PDFTableHead>
              <PDFTableHead>Debit</PDFTableHead>
              <PDFTableHead>Credit</PDFTableHead>
              <PDFTableHead>Bill Total</PDFTableHead>
            </PDFTableRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {report?.date
                    ? dateFormatter(report.date)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.type_name || PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.used_amount
                    ? currencyPositionFormatter(report.used_amount)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.balance_amount
                    ? currencyPositionFormatter(report.balance_amount)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.total_amount
                    ? currencyPositionFormatter(report.total_amount)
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
