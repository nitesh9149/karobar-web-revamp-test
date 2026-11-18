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
  PDF_TEXT_SCALE,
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
import {
  BALANCE_AMOUNT_TRANSACTION_TYPES,
  getNameFromTransactionType,
} from "./all-transactions-report-section";

export const AllTransactionsPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const {
    t,
    currencyPositionFormatter,
    dateFormatter,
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
            {/* Total entries is already rendered by ReportPDFTableInfo below. */}
            {pdfProps?.summaryItems
              ?.filter(({ type }) => type !== "entries")
              ?.map(({ label, value, info }) => (
                <ReportPDFLabelValueDisplay
                  key={label}
                  width="140"
                  label={info ? `${label} (${info})` : label}
                  value={currencyPositionFormatter(value)}
                />
              ))}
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
                    {report?.type === "expense" &&
                      report?.party_details?.name && (
                        <Text
                          style={{
                            fontSize: 8 * PDF_TEXT_SCALE,
                            color: "#211F26",
                          }}
                        >
                          {"\n"}
                          {report.party_details.name}
                        </Text>
                      )}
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
                    BALANCE_AMOUNT_TRANSACTION_TYPES.includes(report?.type)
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
