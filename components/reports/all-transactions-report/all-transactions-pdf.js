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
import React, { Fragment } from "react";
import {
  ReportPDFLabelValueDisplay,
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";
import {
  getNameFromTransactionType,
  TRANSACTION_TYPES,
} from "./all-transactions-report-section";

export const AllTransactionsPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { currencyPositionFormatter, dateFormatter, business } =
    useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title="All Transactions Report"
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
            partyName={pdfProps?.partyName}
          >
            <ReportPDFLabelValueDisplay
              label="Type"
              width="140"
              weight="500"
              value={pdfProps?.transactionType}
            />
            {business.isPersonalFinance ? null : (
              <Fragment>
                <ReportPDFLabelValueDisplay
                  width="140"
                  label="Total Sales (Sales - Sales Return)"
                  value={currencyPositionFormatter(pdfProps?.totalSales)}
                />
                <ReportPDFLabelValueDisplay
                  width="140"
                  label="Total Purchases (Purchase - Purchase Return)"
                  value={currencyPositionFormatter(pdfProps?.totalPurchases)}
                />
              </Fragment>
            )}
            <ReportPDFLabelValueDisplay
              width="140"
              label="Total Payments In"
              value={currencyPositionFormatter(pdfProps?.totalPaymentsIn)}
            />
            <ReportPDFLabelValueDisplay
              width="140"
              label="Total Payments Out"
              value={currencyPositionFormatter(pdfProps?.totalPaymentsOut)}
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Transactions"
            infoValue={pdfProps?.totalTransactions}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>Date</PDFTableHead>
              <PDFTableHead>Txn Type</PDFTableHead>
              <PDFTableHead>Name</PDFTableHead>
              <PDFTableHead>Total Amount</PDFTableHead>
              <PDFTableHead>Rec/Paid Amt</PDFTableHead>
              <PDFTableHead>Balance</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.length > 0 &&
              reports.map((report) => (
                <PDFTableRow key={report.idx}>
                  <PDFTableCell>
                    {report?.date
                      ? dateFormatter(report.date, "MMM dd, yyyy")
                      : null}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.type_name ? report?.type_name : ""}{" "}
                    {report?.number || report.manual_number ? "#" : ""}
                    {report?.manual_number
                      ? report?.manual_number
                      : report?.number
                        ? report?.number
                        : ""}
                  </PDFTableCell>
                  <PDFTableCell>
                    {getNameFromTransactionType(report)}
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
                    {Number(report?.balance_amount) &&
                    TRANSACTION_TYPES?.includes(report?.type)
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
