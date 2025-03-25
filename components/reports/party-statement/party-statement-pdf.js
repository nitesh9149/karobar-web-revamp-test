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
  ReportPDFInfoSection,
  ReportPDFLabelValueDisplay,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";

export const PartyStatementPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, currencyPositionFormatter, dateFormatter, business } =
    useBridgeContext();

  const showRemarksColumn = reports?.some((item) => item.note);

  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
            title={t("partyStatementFill", { partyName: pdfProps?.partyName })}
            partyAddress={pdfProps?.partyAddress}
            partyPhoneNumber={pdfProps?.partyPhoneNumber}
          >
            {business.isPersonalFinance ? null : (
              <Fragment>
                <ReportPDFLabelValueDisplay
                  width="140"
                  label={`${t("totalSales")} (${t("sales")} - ${t("salesReturn")})`}
                  value={currencyPositionFormatter(pdfProps?.totalSales ?? 0)}
                />
                <ReportPDFLabelValueDisplay
                  width="140"
                  label={`${t("totalPurchases")} (${t("purchase")} - ${t("purchaseReturn")})`}
                  value={currencyPositionFormatter(
                    pdfProps?.totalPurchases ?? 0,
                  )}
                />
              </Fragment>
            )}
            <ReportPDFLabelValueDisplay
              width="140"
              label={t("moneyIn")}
              value={currencyPositionFormatter(pdfProps?.moneyIn ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              width="140"
              label={t("moneyOut")}
              value={currencyPositionFormatter(pdfProps?.moneyOut ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              width="140"
              weight="500"
              color="dark"
              label={`${t("total")} ${t(pdfProps?.balance >= 0 ? "receivable" : "payable")}`}
              value={
                pdfProps?.balance
                  ? currencyPositionFormatter(Math.abs(pdfProps.balance ?? 0))
                  : null
              }
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle={t("totalTransactions")}
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t("date")}</PDFTableHead>
              <PDFTableHead flexBasis="12%">{t("transaction")}</PDFTableHead>
              {showRemarksColumn && (
                <PDFTableHead>{t("remarks")})</PDFTableHead>
              )}
              <PDFTableHead>{t("total")}</PDFTableHead>
              <PDFTableHead>{t("recSlashPaid")}</PDFTableHead>
              <PDFTableHead>{t("due")}</PDFTableHead>
              <PDFTableHead>{t("runningBalance")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {report?.date
                    ? dateFormatter(report.date)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell flexBasis="12%">
                  {report?.type_title ? report?.type_title : ""}{" "}
                  {report?.number || report.manual_number ? "#" : ""}
                  {report?.manual_number
                    ? report?.manual_number.split("")
                    : report?.number
                      ? report?.number
                      : ""}
                </PDFTableCell>
                {showRemarksColumn && (
                  <PDFTableCell>{report?.note}</PDFTableCell>
                )}
                <PDFTableCell>
                  {report?.total_amount
                    ? currencyPositionFormatter(Math.abs(report.total_amount))
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.type === "opening-balance" ||
                  report?.type === "party-opening-balance"
                    ? PDF_FALLBACK_TEXT
                    : report?.debit > 0
                      ? currencyPositionFormatter(report.debit ?? 0)
                      : report?.credit > 0
                        ? currencyPositionFormatter(report.credit ?? 0)
                        : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.type === "payment-in" ||
                  report?.type === "payment-out"
                    ? PDF_FALLBACK_TEXT
                    : report?.balance_amount
                      ? currencyPositionFormatter(
                          Math.abs(report.balance_amount ?? 0),
                          ReportPDFInfoSection,
                        )
                      : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {currencyPositionFormatter(report?.running_total ?? 0)}
                </PDFTableCell>
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
