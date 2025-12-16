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
import { Document, Page, Text, View } from "@react-pdf/renderer";
import React from "react";
import {
  ReportPDFSeparator,
  ReportPDFTableInfo,
  ReportPDFLabelValueDisplay,
} from "../reports-pdf-components";
import { useBridgeContext } from "@/context/bridge-context";
import {
  MARKET_PRICE_TRANS_KEY,
  PURCHASE_PRICE_TRANS_KEY,
  QUANTITY_TRANS_KEY,
  SALES_PRICE_TRANS_KEY,
  WHOLESALE_PRICE_TRANS_KEY,
  STOCK_VALUE_TRANS_KEY,
} from "./item-rate-list-report-section";

export const ItemRateListPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, quantityFormatter, currencyPositionFormatter } =
    useBridgeContext();

  const isSalesPriceSelected = pdfProps.columns.includes(SALES_PRICE_TRANS_KEY);

  const isPurchasePriceSelected = pdfProps.columns.includes(
    PURCHASE_PRICE_TRANS_KEY,
  );
  const isMrpSelected = pdfProps.columns.includes(MARKET_PRICE_TRANS_KEY);

  const isWholesalePriceSelected = pdfProps.columns.includes(
    WHOLESALE_PRICE_TRANS_KEY,
  );

  const isQuantitySelected = pdfProps.columns.includes(QUANTITY_TRANS_KEY);

  const isStockValueSelected = pdfProps.columns.includes(STOCK_VALUE_TRANS_KEY);

  return (
    <Document>
      <Page size={pageSize === "a5" ? "A5" : "A4"} style={pdfStyle.page}>
        <View>
          <PDFHeaderSection showAll={true} />
          <ReportPDFSeparator />
          <View
            style={{ ...pdfStyle.justifyBetween, alignItems: "flex-start" }}
          >
            <View style={pdfStyle.reportsLabelValueWrapper}>
              <Text style={pdfStyle.reportTitle}>{t("itemRateList")}</Text>
            </View>
            <View style={pdfStyle.reportsLabelValueWrapper}>
              <ReportPDFLabelValueDisplay
                color="dark"
                label="category"
                value={pdfProps?.category}
              />
              {isStockValueSelected && (
                <ReportPDFLabelValueDisplay
                  color="dark"
                  label="totalStockValue"
                  value={currencyPositionFormatter(pdfProps?.totalStockValue)}
                />
              )}
            </View>
          </View>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle="totalItems"
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead flexValue="1 1 15%">{t("itemName")}</PDFTableHead>
              {isSalesPriceSelected && (
                <PDFTableHead>{t(SALES_PRICE_TRANS_KEY)}</PDFTableHead>
              )}
              {isPurchasePriceSelected && (
                <PDFTableHead>{t(PURCHASE_PRICE_TRANS_KEY)}</PDFTableHead>
              )}
              {isMrpSelected && (
                <PDFTableHead>{t(MARKET_PRICE_TRANS_KEY)}</PDFTableHead>
              )}
              {isWholesalePriceSelected && (
                <PDFTableHead>{t(WHOLESALE_PRICE_TRANS_KEY)}</PDFTableHead>
              )}
              {isQuantitySelected && (
                <PDFTableHead>{t(QUANTITY_TRANS_KEY)}</PDFTableHead>
              )}
              {isStockValueSelected && (
                <PDFTableHead>{t(STOCK_VALUE_TRANS_KEY)}</PDFTableHead>
              )}
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell flexValue="1 1 15%">
                  {report?.name || PDF_FALLBACK_TEXT}
                </PDFTableCell>
                {isSalesPriceSelected && (
                  <PDFTableCell>
                    {report?.sales_price
                      ? currencyPositionFormatter(report.sales_price)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                )}
                {isPurchasePriceSelected && (
                  <PDFTableCell>
                    {report?.purchase_price
                      ? currencyPositionFormatter(report.purchase_price)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                )}
                {isMrpSelected && (
                  <PDFTableCell>
                    {report?.market_price
                      ? currencyPositionFormatter(report.market_price)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                )}
                {isWholesalePriceSelected && (
                  <PDFTableCell>
                    {report?.wholesale_price
                      ? currencyPositionFormatter(report.wholesale_price)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                )}

                {isQuantitySelected && (
                  <PDFTableCell>
                    {report?.quantity
                      ? `${quantityFormatter(report.quantity)} ${report.unit ?? ""}`
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                )}
                {isStockValueSelected && (
                  <PDFTableCell>
                    {report?.stock_value
                      ? currencyPositionFormatter(report.stock_value)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                )}
              </PDFTableRow>
            ))}
          </PDFTable>
        </View>
      </Page>
    </Document>
  );
};
