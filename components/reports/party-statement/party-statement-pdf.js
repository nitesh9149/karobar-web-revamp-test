import {
  PDF_FALLBACK_TEXT,
  PDFBodyMd,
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
            <View style={pdfStyle.reportsLabelValueWrapper}>
              <Text style={pdfStyle.reportTitle}>
                Party Statement of <PDFBodyMd>{pdfProps?.partyName}</PDFBodyMd>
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
            <View style={pdfStyle.reportsLabelValueWrapper}>
              <ReportPDFLabelValueDisplay
                width="180"
                label="Total Sales( Sales - Sales Return)"
                value={
                  pdfProps?.total_sales
                    ? currencyPositionFormatter(pdfProps.total_sales)
                    : null
                }
              />
              <ReportPDFLabelValueDisplay
                width="180"
                label="Total Purchases( Purchase - Purchase Return)"
                value={
                  pdfProps?.total_purchases
                    ? currencyPositionFormatter(pdfProps.total_purchases)
                    : null
                }
              />
              <ReportPDFLabelValueDisplay
                width="180"
                label="Money In"
                value={
                  pdfProps?.money_in
                    ? currencyPositionFormatter(pdfProps.money_in)
                    : null
                }
              />
              <ReportPDFLabelValueDisplay
                width="180"
                label="Money Out"
                value={
                  pdfProps?.money_out
                    ? currencyPositionFormatter(pdfProps.money_out)
                    : null
                }
              />
              <ReportPDFLabelValueDisplay
                width="180"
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
