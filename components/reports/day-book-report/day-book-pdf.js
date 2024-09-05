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
import { TRANSACTION_PARTY_NAME_MAP } from "../all-transactions-report/all-transactions-report-section";

export const DaybookPdf = ({ reports, pdfProps }) => {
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
              <Text style={pdfStyle.reportTitle}>Day Book Report</Text>
              <ReportPDFLabelValueDisplay
                label="Date"
                type="date"
                value={
                  pdfProps?.currentDate
                    ? dateFormatter(pdfProps.currentDate)
                    : null
                }
              />
            </View>
            <View style={pdfStyle.reportsLabelValueWrapper}>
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
            infoTitle="Total Transactions"
            infoValue={pdfProps?.count}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead flexBasis="15%">Txn Type</PDFTableHead>
              <PDFTableHead flexBasis="15%">Party Name</PDFTableHead>
              <PDFTableHead>Total Amount</PDFTableHead>
              <PDFTableHead>Money In</PDFTableHead>
              <PDFTableHead>Money Out</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.length > 0 &&
              reports.map((report) => (
                <PDFTableRow key={report.idx}>
                  <PDFTableCell flexBasis="15%">
                    {report?.type_title
                      ? `${report.type_title} ${
                          report?.number ? `#${report.number}` : ""
                        }`
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell flexBasis="15%">
                    {report?.party_name
                      ? report.party_name
                      : TRANSACTION_PARTY_NAME_MAP[report?.type] ||
                        PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.total_amount
                      ? currencyPositionFormatter(report.total_amount)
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
                </PDFTableRow>
              ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
