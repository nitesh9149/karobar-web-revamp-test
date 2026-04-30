import {
  lineBreakForNonSpacedCharacter,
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
  const {
    t,
    currencyPositionFormatter,
    dateFormatter,
    business,
    translateTypeWithNumber,
  } = useBridgeContext();

  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            title="allTransactionsReport"
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
            partyName={pdfProps?.partyName}
          >
            <ReportPDFLabelValueDisplay
              label="type"
              width="140"
              weight="500"
              value={pdfProps?.transactionType}
            />
            {business.isPersonalFinance ? null : (
              <Fragment>
                <ReportPDFLabelValueDisplay
                  width="140"
                  label={`${t("totalSales")} (${t("sales")} - ${t("salesReturn")})`}
                  value={currencyPositionFormatter(pdfProps?.totalSales)}
                />
                <ReportPDFLabelValueDisplay
                  width="140"
                  label={`${t("totalPurchases")} (${t("purchase")} - ${t("purchaseReturn")})`}
                  value={currencyPositionFormatter(pdfProps?.totalPurchases)}
                />
              </Fragment>
            )}
            <ReportPDFLabelValueDisplay
              width="140"
              label="totalPaymentsIn"
              value={currencyPositionFormatter(pdfProps?.totalPaymentsIn)}
            />
            <ReportPDFLabelValueDisplay
              width="140"
              label="totalPaymentsOut"
              value={currencyPositionFormatter(pdfProps?.totalPaymentsOut)}
            />
            <ReportPDFLabelValueDisplay
              width="140"
              label="totalIncomes"
              value={currencyPositionFormatter(pdfProps?.totalIncomes)}
            />
            <ReportPDFLabelValueDisplay
              width="140"
              label="totalExpenses"
              value={currencyPositionFormatter(pdfProps?.totalExpenses)}
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle={`${t("total")} ${t("transactions")}`}
            infoValue={pdfProps?.totalTransactions}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t("date")}</PDFTableHead>
              <PDFTableHead>{t("txnType")}</PDFTableHead>
              <PDFTableHead>{t("name")}</PDFTableHead>
              <PDFTableHead>{t("totalAmount")}</PDFTableHead>
              <PDFTableHead>{t("recSlashPaidAmt")}</PDFTableHead>
              <PDFTableHead>{t("balance")}</PDFTableHead>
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
                    {lineBreakForNonSpacedCharacter(
                      translateTypeWithNumber({
                        type: report.type,
                        number: report.number,
                        manualNumber: report.manual_number,
                      }),
                    )}
                    {/* {report?.type_name ? report?.type_name : ""}{" "}
                    {report?.number || report.manual_number ? "#" : ""}
                    {report?.manual_number
                      ? report?.manual_number
                      : report?.number
                        ? report?.number
                        : ""}*/}
                  </PDFTableCell>
                  <PDFTableCell>
                    {getNameFromTransactionType(report, t)}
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
