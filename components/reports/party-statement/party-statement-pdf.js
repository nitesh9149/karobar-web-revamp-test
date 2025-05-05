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
import {
  getPartyAdjustmentTitle,
  isPartyAdjustmentType,
} from "@/features/parties/utils";

export const PartyStatementPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { currencyPositionFormatter, dateFormatter, business } =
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
            leadingTitleText={"Party Statement of "}
            title={`${pdfProps?.partyName}`}
            partyAddress={pdfProps?.partyAddress}
            partyPhoneNumber={pdfProps?.partyPhoneNumber}
          >
            {business.isPersonalFinance ? null : (
              <Fragment>
                <ReportPDFLabelValueDisplay
                  width="140"
                  label="Total Sales (Sales - Sales Return)"
                  value={currencyPositionFormatter(pdfProps?.totalSales ?? 0)}
                />
                <ReportPDFLabelValueDisplay
                  width="140"
                  label="Total Purchases (Purchase - Purchase Return)"
                  value={currencyPositionFormatter(
                    pdfProps?.totalPurchases ?? 0,
                  )}
                />
              </Fragment>
            )}
            <ReportPDFLabelValueDisplay
              width="140"
              label="Money In"
              value={currencyPositionFormatter(pdfProps?.moneyIn ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              width="140"
              label="Money Out"
              value={currencyPositionFormatter(pdfProps?.moneyOut ?? 0)}
            />
            <ReportPDFLabelValueDisplay
              width="140"
              weight="500"
              label={
                pdfProps?.balance >= 0 ? "Total Receivable" : "Total Payable"
              }
              color="dark"
              value={
                pdfProps?.balance
                  ? currencyPositionFormatter(Math.abs(pdfProps.balance ?? 0))
                  : null
              }
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="Total Transactions"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead>Date</PDFTableHead>
              <PDFTableHead flexBasis="12%">Particular</PDFTableHead>
              {showRemarksColumn && <PDFTableHead>Remarks</PDFTableHead>}
              <PDFTableHead>Total</PDFTableHead>
              <PDFTableHead>Rec/Paid</PDFTableHead>
              <PDFTableHead>Due</PDFTableHead>
              <PDFTableHead>Running Balance</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell>
                  {report?.date
                    ? dateFormatter(report.date)
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell
                  flexBasis="12%"
                  title="Items"
                  subcells={["Banana", "Apple"]}
                >
                  {isPartyAdjustmentType(report.type) ? (
                    getPartyAdjustmentTitle(report.type)
                  ) : (
                    <Fragment>
                      {report?.type_title ? report?.type_title : ""}{" "}
                      {report?.number || report.manual_number ? "#" : ""}
                      {report?.manual_number
                        ? report?.manual_number.split("")
                        : report?.number
                          ? report?.number
                          : ""}
                    </Fragment>
                  )}
                </PDFTableCell>
                {showRemarksColumn && (
                  <PDFTableCell>{report?.note}</PDFTableCell>
                )}
                <PDFTableCell title="Quantity" subcells={["20 PCs", "12 BAGS"]}>
                  {report?.total_amount
                    ? currencyPositionFormatter(Math.abs(report.total_amount))
                    : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell
                  title="Rate"
                  subcells={["Rs. 1,000", "Rs, 2,000"]}
                >
                  {report?.type === "opening-balance" ||
                  report?.type === "party-opening-balance" ||
                  isPartyAdjustmentType(report?.type)
                    ? PDF_FALLBACK_TEXT
                    : report?.debit > 0
                      ? currencyPositionFormatter(report.debit ?? 0)
                      : report?.credit > 0
                        ? currencyPositionFormatter(report.credit ?? 0)
                        : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell title="Discount" subcells={["---", "20%"]}>
                  {isPartyAdjustmentType(report?.type) ||
                  report?.type === "payment-in" ||
                  report?.type === "payment-out"
                    ? PDF_FALLBACK_TEXT
                    : report?.balance_amount
                      ? currencyPositionFormatter(
                          Math.abs(report.balance_amount ?? 0),
                          ReportPDFInfoSection,
                        )
                      : PDF_FALLBACK_TEXT}
                </PDFTableCell>
                <PDFTableCell
                  title="Total"
                  subcells={["Rs. 1,000", "Rs, 2,000"]}
                >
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
