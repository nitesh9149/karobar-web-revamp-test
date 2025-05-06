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
                width="80"
                label="Received"
                value={currencyPositionFormatter(pdfProps?.received ?? 0)}
              />
            ) : (
              <ReportPDFLabelValueDisplay
                width="80"
                label="Paid"
                value={currencyPositionFormatter(pdfProps?.paid ?? 0)}
              />
            )}
            <ReportPDFLabelValueDisplay
              width="80"
              label="Unpaid"
              value={currencyPositionFormatter(pdfProps?.unpaid ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              width="80"
              label={`Total ${SALES_TYPE_TITLE_MAP[pdfProps?.type]}`}
              color="dark"
              value={currencyPositionFormatter(pdfProps?.totalAmount ?? 0)}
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
              <PDFTableHead flexBasis="12%">Party Name</PDFTableHead>
              <PDFTableHead flexBasis="7%">
                {["sale", "purchase"].includes(pdfProps.type)
                  ? "Date"
                  : "Return Date"}
              </PDFTableHead>
              <PDFTableHead>Total Amount</PDFTableHead>
              <PDFTableHead>
                {pdfProps?.type === "sale" ||
                pdfProps?.type === "purchase-return"
                  ? "Received"
                  : "Paid"}
              </PDFTableHead>
              <PDFTableHead>Balance</PDFTableHead>
            </PDFTableHeaderRow>
            {/* index is used as key because data is being duplicated when sorting when idx is used as key */}
            {reports?.length > 0 &&
              reports.map((report, i) => (
                <PDFTableRow key={i}>
                  <PDFTableCell>
                    {report?.manual_number
                      ? report?.manual_number.split("")
                      : report?.number || PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell flexBasis="12%">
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
