import React from "react";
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
import {
  ReportPDFLabelValueDisplay,
  ReportPDFInfoSection,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";
import { getTransferBalanceMssg } from "@/features/reports/utils";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";

export const BankStatementPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const {
    t,
    dateFormatter,
    translateTypeWithNumber,
    currencyPositionFormatter,
  } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            toDate={pdfProps?.toDate}
            fromDate={pdfProps?.fromDate}
            title={`${pdfProps?.bankName} ${t("bankStatement")}`}
          >
            <ReportPDFLabelValueDisplay
              width="65"
              color="dark"
              weight="500"
              label="closingBalance"
              value={currencyPositionFormatter(pdfProps?.totalAmount)}
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="totalEntries"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t("date")}</PDFTableHead>
              <PDFTableHead>{t("particular")}</PDFTableHead>
              <PDFTableHead>{t("notesSlashRemarks")}</PDFTableHead>
              <PDFTableHead>{t("moneyIn")}</PDFTableHead>
              <PDFTableHead>{t("moneyOut")}</PDFTableHead>
              <PDFTableHead>{t("balance")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {report?.date
                    ? dateFormatter(report.date)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell charWidth={15}>
                  {lineBreakForNonSpacedCharacter(
                    report.type === TRANSACTION_TYPE.transferBalance
                      ? getTransferBalanceMssg(
                          report.from_account_name,
                          report.to_account_name,
                        )
                      : `${translateTypeWithNumber({
                          type: report.type,
                          number: report.number,
                          manualNumber: report.manual_number,
                        })}${
                          report?.type === TRANSACTION_TYPE.expense &&
                          report?.category_title
                            ? ` - ${report.category_title}`
                            : ``
                        }`,
                  )}

                  {/* {report?.type === TRANSACTION_TYPE.expense &&
                    report?.party_name && (
                      <Text style={{ fontSize: 8 * PDF_TEXT_SCALE, color: "#211F26" }}>
                        {"\n"}
                        {report.party_name}
                      </Text>
                    )} */}
                </PDFTableCell>
                <PDFTableCell>{report?.note || PDF_FALLBACK_TEXT}</PDFTableCell>
                <PDFTableCell>
                  {report?.money_in
                    ? currencyPositionFormatter(Math.abs(report.money_in))
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.money_out
                    ? currencyPositionFormatter(Math.abs(report.money_out))
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {currencyPositionFormatter(report?.total ?? 0)}
                </PDFTableCell>
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
