import {
  lineBreakForNonSpacedCharacter,
  PDF_FALLBACK_TEXT,
  PDFBodyMd,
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
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";
import {
  getNameFromTransactionType,
  TRANSACTION_TYPES,
} from "../all-transactions-report/all-transactions-report-section";

const StaffPdfInfoSection = ({ pdfProps, children }) => {
  const { pdfStyle } = usePDFStyle();
  const { t, dateFormatter } = useBridgeContext();
  return (
    <View
      style={{
        ...pdfStyle.justifyBetween,
        alignItems: "flex-start",
      }}
    >
      <View style={pdfStyle.reportsLabelValueWrapper}>
        <View
          style={{
            display: "flex",
            gap: 2,
            flexDirection: "row",
            flexWrap: "wrap",
          }}
        >
          <PDFBodyMd>
            {pdfProps?.staffName
              ? `${pdfProps.staffName} (${t("staffReport")})`
              : t("staffReport")}
          </PDFBodyMd>
        </View>
        <ReportPDFLabelValueDisplay
          label="activity"
          value={pdfProps?.activity}
          width="35"
        />
        <ReportPDFLabelValueDisplay
          label="from"
          type="date"
          value={pdfProps?.fromDate ? dateFormatter(pdfProps.fromDate) : null}
        />
        <ReportPDFLabelValueDisplay
          label="to"
          type="date"
          value={pdfProps?.toDate ? dateFormatter(pdfProps.toDate) : null}
        />
      </View>
      <View style={{ ...pdfStyle.reportsLabelValueWrapper, maxWidth: "55%" }}>
        <ReportPDFLabelValueDisplay
          width="140"
          label="types"
          value={pdfProps?.transactionType}
        />
        {children}
      </View>
    </View>
  );
};

const StaffReportPartiesPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <StaffPdfInfoSection pdfProps={pdfProps} />
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="totalEntries"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t("date")}</PDFTableHead>
              <PDFTableHead flexValue="1 1 28%">{t("partyName")}</PDFTableHead>
              <PDFTableHead>{t("partyType")}</PDFTableHead>
              <PDFTableHead>{t("phoneNumber")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {report?.date
                    ? dateFormatter(report.date, "MMM dd, yyyy")
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell flexValue="1 1 28%">
                  {report?.name || PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.party_type
                    ? t(report.party_type)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.phone_number || PDF_FALLBACK_TEXT}
                </PDFTableCell>
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};

const StaffReportInventoryPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, dateFormatter } = useBridgeContext();
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <StaffPdfInfoSection pdfProps={pdfProps} />
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="totalEntries"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t("date")}</PDFTableHead>
              <PDFTableHead flexValue="1 1 28%">{t("itemName")}</PDFTableHead>
              <PDFTableHead>{t("itemCategory")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {report?.date
                    ? dateFormatter(report.date, "MMM dd, yyyy")
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell flexValue="1 1 28%">
                  {report?.name || PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell>
                  {report?.category || PDF_FALLBACK_TEXT}
                </PDFTableCell>
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};

const StaffReportTransactionsPdf = ({ reports, pdfProps }) => {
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
          <StaffPdfInfoSection pdfProps={pdfProps}>
            {business?.isPersonalFinance ? null : (
              <Fragment>
                <ReportPDFLabelValueDisplay
                  width="140"
                  label={`${t("totalSales")} (${t("sales")} - ${t(
                    "salesReturn",
                  )})`}
                  value={currencyPositionFormatter(pdfProps?.totalSales)}
                />
                <ReportPDFLabelValueDisplay
                  width="140"
                  label={`${t("totalSales")} (${t("purchase")} - ${t(
                    "purchaseReturn",
                  )})`}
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
              label="totalIncome"
              value={currencyPositionFormatter(pdfProps?.totalOtherIncome)}
            />
            <ReportPDFLabelValueDisplay
              width="140"
              label="totalExpense"
              value={currencyPositionFormatter(pdfProps?.totalExpenses)}
            />
          </StaffPdfInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="totalEntries"
            infoValue={pdfProps?.totalEntries}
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

export const StaffReportPdf = (props) => {
  const selectedType = props?.pdfProps?.selectedType;

  if (selectedType === "parties") {
    return <StaffReportPartiesPdf {...props} />;
  }
  if (selectedType === "inventory-items") {
    return <StaffReportInventoryPdf {...props} />;
  }
  return <StaffReportTransactionsPdf {...props} />;
};

export {
  StaffReportPartiesPdf,
  StaffReportInventoryPdf,
  StaffReportTransactionsPdf,
};
