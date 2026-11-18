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
  PDF_TEXT_SCALE,
} from "@/components/pdf-components";
import { Document, Page, Text, View } from "@react-pdf/renderer";
import React from "react";
import {
  ReportPDFLabelValueDisplay,
  ReportPDFSeparator,
  ReportPDFTableInfo,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";
import {
  BALANCE_AMOUNT_TRANSACTION_TYPES,
  getNameFromTransactionType,
} from "../all-transactions-report/all-transactions-report-section";
import { isSameDay } from "date-fns";
import { getEntryDate, getEntryDateLabel, isUpdatedActivity } from "./utils";

const StaffPdfInfoSection = ({ pdfProps, children }) => {
  const { pdfStyle } = usePDFStyle();
  const { t, dateFormatter } = useBridgeContext();
  // Same calendar day (e.g. today/yesterday) → show a single "Date" instead of
  // a From/To range.
  const showSingleDate =
    pdfProps?.fromDate &&
    pdfProps?.toDate &&
    isSameDay(new Date(pdfProps.fromDate), new Date(pdfProps.toDate));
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
          label={showSingleDate || !pdfProps?.toDate ? "date" : "from"}
          type="date"
          value={pdfProps?.fromDate ? dateFormatter(pdfProps.fromDate) : null}
        />
        {!showSingleDate && (
          <ReportPDFLabelValueDisplay
            label="to"
            type="date"
            value={pdfProps?.toDate ? dateFormatter(pdfProps.toDate) : null}
          />
        )}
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
  const isUpdated = isUpdatedActivity(pdfProps?.activityValue);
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
              <PDFTableHead>{t(getEntryDateLabel(isUpdated))}</PDFTableHead>
              <PDFTableHead flexValue="1 1 28%">{t("partyName")}</PDFTableHead>
              <PDFTableHead>{t("partyType")}</PDFTableHead>
              <PDFTableHead>{t("phoneNumber")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => {
              const date = getEntryDate(report, isUpdated);
              return (
                <PDFTableRow key={report.idx}>
                  <PDFTableCell>
                    {date
                      ? dateFormatter(date, "MMM dd, yyyy")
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
              );
            })}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};

const StaffReportInventoryPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, dateFormatter } = useBridgeContext();
  const isUpdated = isUpdatedActivity(pdfProps?.activityValue);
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
              <PDFTableHead>{t(getEntryDateLabel(isUpdated))}</PDFTableHead>
              <PDFTableHead flexValue="1 1 28%">{t("itemName")}</PDFTableHead>
              <PDFTableHead>{t("itemCategory")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => {
              const date = getEntryDate(report, isUpdated);
              return (
                <PDFTableRow key={report.idx}>
                  <PDFTableCell>
                    {date
                      ? dateFormatter(date, "MMM dd, yyyy")
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell flexValue="1 1 28%">
                    {report?.name || PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                  <PDFTableCell>
                    {report?.category_name || PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                </PDFTableRow>
              );
            })}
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
    translateTypeWithNumber,
  } = useBridgeContext();
  const isUpdated = isUpdatedActivity(pdfProps?.activityValue);
  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <StaffPdfInfoSection pdfProps={pdfProps}>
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
          </StaffPdfInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="totalEntries"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>{t(getEntryDateLabel(isUpdated))}</PDFTableHead>
              <PDFTableHead>{t("txnType")}</PDFTableHead>
              <PDFTableHead>{t("name")}</PDFTableHead>
              <PDFTableHead>{t("totalAmount")}</PDFTableHead>
              <PDFTableHead>{t("recSlashPaidAmt")}</PDFTableHead>
              <PDFTableHead>{t("balance")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.length > 0 &&
              reports.map((report) => {
                const date = getEntryDate(report, isUpdated);
                return (
                  <PDFTableRow key={report.idx}>
                    <PDFTableCell>
                      {date
                        ? dateFormatter(date, "MMM dd, yyyy")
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

                      {report?.party_details?.name &&
                        report?.type === "expense" && (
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
                );
              })}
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
