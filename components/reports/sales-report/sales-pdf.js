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
import { Document, Page, View } from "@react-pdf/renderer";
import React from "react";
import {
  ReportPDFLabelValueDisplay,
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";
import {
  getTransactionTypeInvoiceHeader,
  SALES_TYPE_TITLE_MAP,
} from "./sales-report-section";
import { TRANSACTION_PARTY_NAME_MAP } from "../all-transactions-report/all-transactions-report-section";

export const SalesPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { currencyPositionFormatter, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title={`${SALES_TYPE_TITLE_MAP[pdfProps?.type]} Report`}
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
          >
            {pdfProps?.type === "sale" ||
            pdfProps?.type === "purchase-return" ? (
              <ReportPDFLabelValueDisplay
                width="70"
                label="Received"
                value={
                  pdfProps?.received
                    ? currencyPositionFormatter(pdfProps.received)
                    : null
                }
              />
            ) : (
              <ReportPDFLabelValueDisplay
                width="70"
                label="Paid"
                value={
                  pdfProps?.paid
                    ? currencyPositionFormatter(pdfProps.paid)
                    : null
                }
              />
            )}
            <ReportPDFLabelValueDisplay
              width="70"
              label="Unpaid"
              value={
                pdfProps?.unpaid
                  ? currencyPositionFormatter(pdfProps.unpaid)
                  : null
              }
            />
            <ReportPDFLabelValueDisplay
              width="70"
              label={`Total ${SALES_TYPE_TITLE_MAP[pdfProps?.type]}`}
              color="dark"
              value={
                pdfProps?.totalAmount
                  ? currencyPositionFormatter(pdfProps.totalAmount)
                  : null
              }
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle={`Total ${SALES_TYPE_TITLE_MAP[pdfProps?.type]}`}
            infoValue={pdfProps?.totalTransactions}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>
                {getTransactionTypeInvoiceHeader(pdfProps?.type)}
              </PDFTableHead>
              <PDFTableHead flexBasis="20%">Party Name</PDFTableHead>
              <PDFTableHead flexBasis="7%">Date</PDFTableHead>
              <PDFTableHead>Total</PDFTableHead>
              <PDFTableHead>
                {pdfProps?.type === "sale" ||
                pdfProps?.type === "purchase-return"
                  ? "Received"
                  : "Paid"}
              </PDFTableHead>
              <PDFTableHead>Balance</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.length > 0 &&
              reports.map((report) => (
                <PDFTableRow key={report.idx}>
                  <PDFTableCell>
                    {report?.number || PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell flexBasis="20%">
                    {report?.party_details?.name
                      ? report.party_details.name
                      : TRANSACTION_PARTY_NAME_MAP[report?.type] ||
                        PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell flexBasis="7%">
                    {report?.date
                      ? dateFormatter(report.date, "MMM dd, yyyy")
                      : null}
                  </PDFTableCell>
                  <PDFTableCell>
                    {Number(report?.total_amount)
                      ? currencyPositionFormatter(report.total_amount)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {Number(report?.used_amount)
                      ? currencyPositionFormatter(report.used_amount)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {Number(report?.balance_amount)
                      ? currencyPositionFormatter(report.balance_amount)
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
