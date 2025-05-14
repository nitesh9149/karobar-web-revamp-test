import {
  PDF_FALLBACK_TEXT,
  PDFHeaderSection,
  PDFRemarksTableCell,
  PDFTable,
  PDFTableCell,
  PDFTableCellItem,
  PDFTableHead,
  PDFTableHeaderRow,
  PDFTableRow,
  usePDFStyle,
} from "@/components/pdf-components";
import { Document, Page, Text, View } from "@react-pdf/renderer";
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
  const { t, currencyPositionFormatter, dateFormatter, business } =
    useBridgeContext();

  const showItemsInPdf = pdfProps.showItemsInPdf;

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
              <PDFTableHead flexBasis="12%">{t("particulars")}</PDFTableHead>
              <PDFTableHead>{t("total")}</PDFTableHead>
              <PDFTableHead>{t("recSlashPaid")}</PDFTableHead>
              <PDFTableHead>{t("due")}</PDFTableHead>
              <PDFTableHead>{t("runningBalance")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => {
              return (
                <Fragment key={report.idx}>
                  <PDFTableRow>
                    <PDFTableCell>
                      {report?.date
                        ? dateFormatter(report.date)
                        : PDF_FALLBACK_TEXT}
                    </PDFTableCell>
                    <PDFTableCell flexBasis="12%">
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
                    <PDFTableCell>
                      {report?.total_amount
                        ? currencyPositionFormatter(
                            Math.abs(report.total_amount),
                          )
                        : PDF_FALLBACK_TEXT}
                    </PDFTableCell>
                    <PDFTableCell>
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
                    <PDFTableCell>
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
                    <PDFTableCell>
                      {currencyPositionFormatter(report?.running_total ?? 0)}
                    </PDFTableCell>
                  </PDFTableRow>

                  {showItemsInPdf && (
                    <BillingItemsRow
                      scale={scale}
                      pdfStyle={pdfStyle}
                      items={report?.items}
                    />
                  )}

                  {report?.note ? (
                    <PDFTableRow>
                      <PDFTableCell borderTopWidth={0}></PDFTableCell>
                      <PDFRemarksTableCell flexBasis="73%">
                        {report?.note}
                      </PDFRemarksTableCell>
                    </PDFTableRow>
                  ) : null}
                </Fragment>
              );
            })}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};

const BillingItemsRow = ({ items, pdfStyle, scale }) => {
  const { currencyPositionFormatter } = useBridgeContext();

  if (!items || items.length === 0) return null;

  const itemsList = items?.map((item) => {
    return {
      itemName: item.item_name,
      total: currencyPositionFormatter(item.total),
      quantity: `${Number(item.quantity)} ${item.unit}`,
      rate: currencyPositionFormatter(item.rate),
      discount:
        Number(item.discount_amount) > 0
          ? `${currencyPositionFormatter(item.discount_amount)} (${item.discount_percent}%)`
          : "--",
    };
  });

  const fontWeight = 500;

  return (
    <>
      <PDFTableRow>
        <PDFTableCellItem></PDFTableCellItem>
        <PDFTableCellItem flexBasis="12%">
          <Text
            style={{
              ...pdfStyle.bodySm,
              fontSize: 6.4 * scale,
              color: "#817F8B",
              fontWeight,
              paddingTop: 8,
            }}
          >
            Items
          </Text>
        </PDFTableCellItem>
        <PDFTableCellItem>
          <Text
            style={{
              ...pdfStyle.bodySm,
              fontSize: 6.4 * scale,
              color: "#817F8B",
              fontWeight,
              paddingTop: 8,
            }}
          >
            Total
          </Text>
        </PDFTableCellItem>
        <PDFTableCellItem>
          <Text
            style={{
              ...pdfStyle.bodySm,
              fontSize: 6.4 * scale,
              color: "#817F8B",
              fontWeight,
              paddingTop: 8,
            }}
          >
            Quantity
          </Text>
        </PDFTableCellItem>
        <PDFTableCellItem>
          <Text
            style={{
              ...pdfStyle.bodySm,
              fontSize: 6.4 * scale,
              color: "#817F8B",
              fontWeight,
              paddingTop: 8,
            }}
          >
            Rate
          </Text>
        </PDFTableCellItem>
        <PDFTableCellItem>
          <Text
            style={{
              ...pdfStyle.bodySm,
              fontSize: 6.4 * scale,
              color: "#817F8B",
              fontWeight,
              paddingTop: 8,
            }}
          >
            Discount
          </Text>
        </PDFTableCellItem>
      </PDFTableRow>
      {itemsList?.map((item, idx) => (
        <PDFTableRow key={idx}>
          <PDFTableCellItem></PDFTableCellItem>
          <PDFTableCellItem flexBasis="12%" title="Items">
            {item?.itemName}
          </PDFTableCellItem>
          <PDFTableCellItem title="Total">{item?.total}</PDFTableCellItem>
          <PDFTableCellItem title="Quantity">{item?.quantity}</PDFTableCellItem>
          <PDFTableCellItem title="Rate">{item?.rate}</PDFTableCellItem>
          <PDFTableCellItem title="Discount">{item?.discount}</PDFTableCellItem>
        </PDFTableRow>
      ))}
    </>
  );
};
