import {
  PDF_FALLBACK_TEXT,
  PDFBodyMd,
  PDFHeaderSection,
  PDFReportTitle,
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
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection>
            <View style={pdfStyle.reportsLabelValueWrapper}>
              <PDFReportTitle>
                Party Statement of {pdfProps?.partyName}
              </PDFReportTitle>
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
                width="70"
                label="Total Sales"
                value={
                  pdfProps?.totalSales
                    ? currencyPositionFormatter(pdfProps.totalSales)
                    : null
                }
              />
              <ReportPDFLabelValueDisplay
                width="70"
                label="Total Purchases"
                value={
                  pdfProps?.totalPurchases
                    ? currencyPositionFormatter(pdfProps.totalPurchases)
                    : null
                }
              />
              <ReportPDFLabelValueDisplay
                width="70"
                label="Money In"
                value={
                  pdfProps?.moneyIn
                    ? currencyPositionFormatter(pdfProps.moneyIn)
                    : null
                }
              />
              <ReportPDFLabelValueDisplay
                width="70"
                label="Money Out"
                value={
                  pdfProps?.moneyOut
                    ? currencyPositionFormatter(pdfProps.moneyOut)
                    : null
                }
              />
              <ReportPDFLabelValueDisplay
                width="70"
                weight="500"
                label="Closing Balance"
                color="dark"
                value={
                  pdfProps?.balance
                    ? currencyPositionFormatter(pdfProps.balance)
                    : null
                }
              />
            </View>
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Transactions"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>Date</PDFTableHead>
              <PDFTableHead>Particular</PDFTableHead>
              <PDFTableHead>Debit</PDFTableHead>
              <PDFTableHead>Credit</PDFTableHead>
              <PDFTableHead>Bill Total</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {report?.date
                    ? dateFormatter(report.date)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.type_title
                    ? `${report.type_title} ${
                        report?.number ? `#${report.number}` : ""
                      }`
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.money_in
                    ? currencyPositionFormatter(report.money_in)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.money_out
                    ? currencyPositionFormatter(report.money_out)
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
