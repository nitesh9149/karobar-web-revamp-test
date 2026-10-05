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

export const IncomeExpenseTransactionPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const {
    t,
    currencyPositionFormatter,
    dateFormatter,
    translateTypeWithNumber,
  } = useBridgeContext();

  return (
    <Document>
      <Page size={pageSize === "a4" ? "A4" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <ReportPDFInfoSection
            fromDate={pdfProps?.fromDate}
            toDate={pdfProps?.toDate}
            title={t("incomeExpenseReport")}
          >
            <ReportPDFLabelValueDisplay
              label="reportType"
              color="dark"
              value={t(pdfProps?.type)}
            />
            {pdfProps?.type !== "both" && (
              <ReportPDFLabelValueDisplay
                label="category"
                color="dark"
                value={pdfProps?.category}
              />
            )}
            {pdfProps?.partyName && (
              <ReportPDFLabelValueDisplay
                label="party"
                color="dark"
                value={pdfProps.partyName}
              />
            )}
            {(pdfProps?.type === "income" || pdfProps?.type === "both") && (
              <ReportPDFLabelValueDisplay
                label="totalIncome"
                color="dark"
                value={currencyPositionFormatter(pdfProps?.totalIncome ?? 0)}
              />
            )}
            {(pdfProps?.type === "expense" || pdfProps?.type === "both") && (
              <ReportPDFLabelValueDisplay
                label="totalExpense"
                color="dark"
                value={currencyPositionFormatter(pdfProps?.totalExpense ?? 0)}
              />
            )}
            {pdfProps?.type === "both" && (
              <ReportPDFLabelValueDisplay
                color="dark"
                weight="500"
                label="netAmount"
                value={currencyPositionFormatter(pdfProps?.netAmount ?? 0)}
              />
            )}
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle={`${t("total")} ${t("entries")}`}
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t("date")}</PDFTableHead>
              <PDFTableHead>{t("type")}</PDFTableHead>
              <PDFTableHead>{t("category")}</PDFTableHead>
              <PDFTableHead>{t("paymentMode")}</PDFTableHead>
              <PDFTableHead>{t("amount")}</PDFTableHead>
              <PDFTableHead>{t("notesSlashRemarks")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.length > 0 &&
              reports.map((report) => (
                <PDFTableRow key={report.idx}>
                  <PDFTableCell>
                    {report?.date
                      ? dateFormatter(report.date)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {lineBreakForNonSpacedCharacter(
                      translateTypeWithNumber({
                        type: report.type,
                        number: report.number,
                        manualNumber: report.manual_number,
                      }),
                    )}
                  </PDFTableCell>

                  <PDFTableCell>
                    {report?.category_title || PDF_FALLBACK_TEXT}
                    {report?.party_name && !pdfProps?.hasPartyFilter && (
                      <Text
                        style={{
                          fontSize: 8 * PDF_TEXT_SCALE,
                          color: "#211F26",
                        }}
                      >
                        {"\n"}
                        {report.party_name}
                      </Text>
                    )}
                  </PDFTableCell>

                  <PDFTableCell>
                    {report?.from_account_name || PDF_FALLBACK_TEXT}
                  </PDFTableCell>

                  <PDFTableCell>
                    {currencyPositionFormatter(report?.total_amount ?? 0)}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.note || PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                </PDFTableRow>
              ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
