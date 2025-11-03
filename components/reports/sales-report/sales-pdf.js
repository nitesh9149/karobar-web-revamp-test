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
import React from "react";
import {
  ReportPDFLabelValueDisplay,
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";
import {
  SALES_TYPE_TITLE_MAP,
  getTransactionTypeInvoiceHeaderTransKey,
} from "./sales-report-section";
import { TRANSACTION_PARTY_NAME_MAP } from "../all-transactions-report/all-transactions-report-section";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";

export const SalesPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, currencyPositionFormatter, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
            title={`${t(SALES_TYPE_TITLE_MAP[pdfProps?.type])} ${t("report")}`}
          >
            {["sale", "purchase-return"].includes(pdfProps?.type) ? (
              <ReportPDFLabelValueDisplay
                width="80"
                label="received"
                value={currencyPositionFormatter(pdfProps?.received ?? 0)}
              />
            ) : (
              <ReportPDFLabelValueDisplay
                width="80"
                label="paid"
                value={currencyPositionFormatter(pdfProps?.paid ?? 0)}
              />
            )}
            <ReportPDFLabelValueDisplay
              width="80"
              label="unpaid"
              value={currencyPositionFormatter(pdfProps?.unpaid ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              width="80"
              color="dark"
              label={`${t("total")} ${t(SALES_TYPE_TITLE_MAP[pdfProps?.type])}`}
              value={currencyPositionFormatter(pdfProps?.totalAmount ?? 0)}
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />

          <ReportPDFTableInfo
            infoTitle={`${t("total")} ${t(SALES_TYPE_TITLE_MAP[pdfProps?.type])}`}
            infoValue={pdfProps?.totalTransactions}
          />

          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>
                {t(getTransactionTypeInvoiceHeaderTransKey(pdfProps?.type))}
              </PDFTableHead>

              <PDFTableHead flexBasis="12%">{t("partyName")}</PDFTableHead>
              <PDFTableHead flexBasis="7%">
                {t(
                  [TRANSACTION_TYPE.sale, TRANSACTION_TYPE.purchase].includes(
                    pdfProps.type,
                  )
                    ? "date"
                    : "returnDate",
                )}
              </PDFTableHead>
              <PDFTableHead>{t("totalAmount")}</PDFTableHead>

              <PDFTableHead>
                {t(
                  [
                    TRANSACTION_TYPE.sale,
                    TRANSACTION_TYPE.purchaseReturn,
                  ].includes(pdfProps?.type)
                    ? "received"
                    : "paid",
                )}
              </PDFTableHead>
              <PDFTableHead>{t("balance")}</PDFTableHead>
            </PDFTableHeaderRow>
            {/* index is used as key because data is being duplicated when sorting when idx is used as key */}
            {reports?.length > 0 &&
              reports.map((report, i) => (
                <PDFTableRow key={i}>
                  <PDFTableCell>
                    {lineBreakForNonSpacedCharacter(
                      report?.manual_number ||
                        report?.number ||
                        PDF_FALLBACK_TEXT,
                    )}
                  </PDFTableCell>
                  <PDFTableCell flexBasis="12%">
                    {report?.party_details?.name ||
                      t(TRANSACTION_PARTY_NAME_MAP[report?.type]) ||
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
