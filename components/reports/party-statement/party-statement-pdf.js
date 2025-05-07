import {
  PDF_FALLBACK_TEXT,
  PDFHeaderSection,
  PDFRemarksTableCell,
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
              <PDFTableHead flexBasis="12%">Particulars</PDFTableHead>
              <PDFTableHead>Total</PDFTableHead>
              <PDFTableHead>Rec/Paid</PDFTableHead>
              <PDFTableHead>Due</PDFTableHead>
              <PDFTableHead>Running Balance</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => {
              const itemNames = report?.items?.map((item) => item.item_name);
              const totals = report?.items?.map((item) =>
                currencyPositionFormatter(item.total),
              );
              const quantities = report?.items?.map(
                (item) => `${Number(item.quantity)} ${item.unit}`,
              );

              const rates = report?.items?.map((item) =>
                currencyPositionFormatter(item.rate),
              );
              const discounts = report?.items?.map((item) =>
                Number(item.discount_amount) > 0
                  ? `${currencyPositionFormatter(item.discount_amount)} (${item.discount_percent}%)`
                  : "--",
              );
              return (
                <>
                  <PDFTableRow key={report.idx}>
                    <PDFTableCell>
                      {report?.date
                        ? dateFormatter(report.date)
                        : PDF_FALLBACK_TEXT}
                    </PDFTableCell>
                    <PDFTableCell
                      flexBasis="12%"
                      title="Items"
                      subcells={itemNames}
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
                    <PDFTableCell title="Total" subcells={totals}>
                      {report?.total_amount
                        ? currencyPositionFormatter(
                            Math.abs(report.total_amount),
                          )
                        : PDF_FALLBACK_TEXT}
                    </PDFTableCell>
                    <PDFTableCell title="Quantity" subcells={quantities}>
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
                    <PDFTableCell title="Rate" subcells={rates}>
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
                    <PDFTableCell title="Discount" subcells={discounts}>
                      {currencyPositionFormatter(report?.running_total ?? 0)}
                    </PDFTableCell>
                  </PDFTableRow>
                  {report?.note && (
                    <PDFTableRow>
                      <PDFTableCell borderTopWidth={0}></PDFTableCell>
                      <PDFRemarksTableCell flexBasis="73%">
                        {report?.note}
                      </PDFRemarksTableCell>
                    </PDFTableRow>
                  )}
                </>
              );
            })}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
