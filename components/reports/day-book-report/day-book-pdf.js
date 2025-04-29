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
import { getNameFromTransactionType } from "../all-transactions-report/all-transactions-report-section";
import { getTransferBalanceMssg } from "@/features/reports/utils";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";

export const DaybookPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { currencyPositionFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title="Day Book Report"
            fromDate={pdfProps?.currentDate}
          >
            <ReportPDFLabelValueDisplay
              width={140}
              label="Money In"
              value={currencyPositionFormatter(pdfProps?.moneyIn ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              width={140}
              label="Money Out"
              value={currencyPositionFormatter(pdfProps?.moneyOut ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              label="Total Sales (Sales - Sales Return)"
              width={140}
              value={currencyPositionFormatter(pdfProps?.totalSales ?? 0)}
            />

            <ReportPDFLabelValueDisplay
              label="Total Purchases (Purchase - Purchase Return)"
              width={140}
              value={currencyPositionFormatter(pdfProps?.totalPurchases ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              label="Net Amount (Money In - Money Out)"
              width={140}
              color="black"
              weight="600"
              value={currencyPositionFormatter(pdfProps?.totalAmount ?? 0)}
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Transactions"
            infoValue={pdfProps?.totalTransactions}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead flexBasis="15%">Txn Type</PDFTableHead>
              <PDFTableHead flexBasis="15%">Name</PDFTableHead>
              <PDFTableHead>Total Amount</PDFTableHead>
              <PDFTableHead>Money In</PDFTableHead>
              <PDFTableHead>Money Out</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.length > 0 &&
              reports.map((report) => (
                <PDFTableRow key={report.idx}>
                  <PDFTableCell flexBasis="15%">
                    {report.type === TRANSACTION_TYPE.transferBalance
                      ? getTransferBalanceMssg(
                          report.from_account_name,
                          report.to_account_name,
                        )
                      : report?.type_title
                        ? `${report.type_title} ${
                            report?.number
                              ? `#${
                                  report.manual_number
                                    ? report.manual_number
                                    : report.number
                                }`
                              : ""
                          }`
                        : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell flexBasis="15%">
                    {getNameFromTransactionType(report)}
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
