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
import { isPartyAdjustmentType } from "@/features/parties/utils";

export const PartyStatementPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize, fontScale } = usePDFStyle();
  const {
    t,
    currencyPositionFormatter,
    dateFormatter,
    business,
    translateTypeWithNumber,
  } = useBridgeContext();

  const showItemsInPdf = pdfProps.showItemsInPdf;
  const isSwitchActive = pdfProps.isSwitchActive;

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
            {business.isPersonalFinance || isSwitchActive ? null : (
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
              width={isSwitchActive ? "70" : "140"}
              label={isSwitchActive ? "totalDebit" : "moneyIn"}
              value={currencyPositionFormatter(
                isSwitchActive
                  ? (Math.abs(pdfProps?.totalDebit) ?? 0)
                  : (pdfProps?.moneyIn ?? 0),
              )}
            />
            <ReportPDFLabelValueDisplay
              width={isSwitchActive ? "70" : "140"}
              label={isSwitchActive ? "totalCredit" : "moneyOut"}
              value={currencyPositionFormatter(
                isSwitchActive
                  ? (Math.abs(pdfProps?.totalCredit) ?? 0)
                  : (pdfProps?.moneyOut ?? 0),
              )}
            />
            <ReportPDFLabelValueDisplay
              width={isSwitchActive ? "70" : "140"}
              weight="500"
              label={
                isSwitchActive
                  ? "netBalance"
                  : pdfProps?.balance >= 0
                    ? "totalReceivable"
                    : "totalPayable"
              }
              color="dark"
              value={
                pdfProps?.balance
                  ? currencyPositionFormatter(pdfProps.balance ?? 0)
                  : null
              }
            />
          </ReportPDFInfoSection>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="totalTransactions"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead> {t("date")}</PDFTableHead>
              <PDFTableHead flexBasis="12%">{t("particulars")}</PDFTableHead>
              {isSwitchActive && <PDFTableHead></PDFTableHead>}
              <PDFTableHead>
                {t(isSwitchActive ? "debit" : "total")}
              </PDFTableHead>
              <PDFTableHead>
                {t(isSwitchActive ? "credit" : "recSlashPaid")}
              </PDFTableHead>
              {!isSwitchActive && <PDFTableHead>{t("due")}</PDFTableHead>}
              <PDFTableHead>{t("runningBalance")}</PDFTableHead>
            </PDFTableHeaderRow>
            {reports?.map((report) => {
              const isTransactionSaleOrPurchaseReturn =
                report.type === "sale" || report.type === "purchase-return";

              const isTransactionPurchaseOrSaleReturn =
                report.type === "purchase" || report.type === "sale-return";
              const isTransactionExpense = report.type === "expense";
              const items = showItemsInPdf ? getStatementItems(report) : [];
              const hasItems = items.length > 0;
              return (
                <Fragment key={report.idx}>
                  <View wrap={false}>
                    <PDFTableRow>
                      <PDFTableCell>
                        {report?.date
                          ? dateFormatter(report.date)
                          : PDF_FALLBACK_TEXT}
                      </PDFTableCell>
                      <PDFTableCell flexBasis="12%" charWidth={33}>
                        {translateTypeWithNumber({
                          type: report.type,
                          number: report.number,
                          manualNumber: report.manual_number,
                          balanceAmount: report.balance_amount,
                        })}
                        {isTransactionExpense && report?.category_title
                          ? ` - ${report.category_title}`
                          : ""}
                      </PDFTableCell>
                      {isSwitchActive && <PDFTableCell></PDFTableCell>}
                      {isSwitchActive ? (
                        <PDFTableCell>
                          {report?.debit
                            ? currencyPositionFormatter(Math.abs(report.debit))
                            : isTransactionSaleOrPurchaseReturn
                              ? currencyPositionFormatter(0)
                              : PDF_FALLBACK_TEXT}
                        </PDFTableCell>
                      ) : (
                        <PDFTableCell>
                          {report?.total_amount
                            ? currencyPositionFormatter(
                                Math.abs(report.total_amount),
                              )
                            : PDF_FALLBACK_TEXT}
                        </PDFTableCell>
                      )}

                      {isSwitchActive ? (
                        <PDFTableCell>
                          {report?.credit
                            ? currencyPositionFormatter(Math.abs(report.credit))
                            : isTransactionPurchaseOrSaleReturn
                              ? currencyPositionFormatter(0)
                              : PDF_FALLBACK_TEXT}
                        </PDFTableCell>
                      ) : (
                        <PDFTableCell>
                          {report?.type === "opening-balance" ||
                          report?.type === "party-opening-balance" ||
                          isPartyAdjustmentType(report?.type)
                            ? PDF_FALLBACK_TEXT
                            : ["payment-in", "payment-out"].includes(
                                  report?.type,
                                )
                              ? currencyPositionFormatter(
                                  report.total_amount ?? 0,
                                )
                              : Number(report.used_amount) > 0
                                ? currencyPositionFormatter(
                                    report.used_amount ?? 0,
                                  )
                                : PDF_FALLBACK_TEXT}
                        </PDFTableCell>
                      )}

                      {!isSwitchActive && (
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
                      )}
                      <PDFTableCell>
                        {currencyPositionFormatter(report?.running_total ?? 0)}
                      </PDFTableCell>
                    </PDFTableRow>

                    {hasItems && (
                      <BillingItemsHeaderRow
                        fontScale={fontScale}
                        pdfStyle={pdfStyle}
                      />
                    )}
                  </View>

                  {hasItems && <BillingItemsDataRows items={items} />}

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

const getStatementItems = (report) => {
  if (report?.items?.length) {
    return report.items;
  }

  const breakdown =
    report?.details?.meta?.income_expense_title_breakdown ??
    report?.meta?.income_expense_title_breakdown ??
    report?.income_expense_title_breakdown ??
    [];

  return breakdown.map((item) => ({
    item_name: item?.name,
    total: item?.amount ?? Number(item?.quantity) * Number(item?.rate),
    quantity: item?.quantity,
    unit: "",
    rate: item?.rate,
    discount_amount: item?.discount_amount,
    discount_percent: item?.discount_percent,
  }));
};

const BillingItemsHeaderRow = ({ pdfStyle, fontScale }) => {
  const { t } = useBridgeContext();
  const fontWeight = 500;
  const headerTextStyle = {
    ...pdfStyle.bodySm,
    fontSize: 6.4 * fontScale,
    fontWeight,
    paddingTop: 8,
  };

  return (
    <PDFTableRow>
      <PDFTableCellItem></PDFTableCellItem>
      <PDFTableCellItem flexBasis="12%">
        <Text style={headerTextStyle}>{t("items")}</Text>
      </PDFTableCellItem>
      <PDFTableCellItem>
        <Text style={headerTextStyle}>{t("total")}</Text>
      </PDFTableCellItem>
      <PDFTableCellItem>
        <Text style={headerTextStyle}>{t("quantity")}</Text>
      </PDFTableCellItem>
      <PDFTableCellItem>
        <Text style={headerTextStyle}>{t("rate")}</Text>
      </PDFTableCellItem>
      <PDFTableCellItem>
        <Text style={headerTextStyle}>{t("discount")}</Text>
      </PDFTableCellItem>
    </PDFTableRow>
  );
};

const BillingItemsDataRows = ({ items }) => {
  const {
    currencyPositionFormatter,
    quantityFormatter,
    decimalFormatter,
    numberFormatter,
  } = useBridgeContext();

  if (!items || items.length === 0) return null;

  return items.map((item, idx) => {
    const discount =
      Number(item.discount_amount) > 0
        ? `${currencyPositionFormatter(item.discount_amount)} (${numberFormatter(
            decimalFormatter(Number(item.discount_percent)),
          )}%)`
        : "--";

    return (
      <PDFTableRow key={idx}>
        <PDFTableCellItem></PDFTableCellItem>
        <PDFTableCellItem flexBasis="12%">{item.item_name}</PDFTableCellItem>
        <PDFTableCellItem>
          {currencyPositionFormatter(item.total)}
        </PDFTableCellItem>
        <PDFTableCellItem>
          {`${quantityFormatter(item.quantity)} ${item.unit ?? ""}`.trim()}
        </PDFTableCellItem>
        <PDFTableCellItem>
          {currencyPositionFormatter(item.rate)}
        </PDFTableCellItem>
        <PDFTableCellItem>{discount}</PDFTableCellItem>
      </PDFTableRow>
    );
  });
};
