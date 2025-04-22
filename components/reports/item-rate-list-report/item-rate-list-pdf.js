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

export const ItemRateListPdf = ({ reports, pdfProps }) => {
  const { pdfStyle, pageSize } = usePDFStyle();
  const { t, quantityFormatter, currencyPositionFormatter } =
    useBridgeContext();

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
                label={t("category")}
                value={pdfProps?.category}
              />
            </View>
          </View>
          <ReportPDFSeparator />
          <ReportPDFTableInfo
            infoTitle={t("totalItems")}
            infoValue={pdfProps?.totalEntries}
          />
          <PDFTable>
            <PDFTableHeaderRow>
              <PDFTableHead flexValue="1 1 15%">{t("itemName")}</PDFTableHead>
              {pdfProps.columns.includes("Sales Price") && (
                <PDFTableHead>{t("salesPrice")}</PDFTableHead>
              )}
              {pdfProps.columns.includes("Purchase Price") && (
                <PDFTableHead>{t("purchasePrice")}</PDFTableHead>
              )}
              {pdfProps.columns.includes("MRP") && (
                <PDFTableHead>{t("mrp")}</PDFTableHead>
              )}
              {pdfProps.columns.includes("Wholesale Price") && (
                <PDFTableHead>{t("wholesalePrice")}</PDFTableHead>
              )}
              {pdfProps.columns.includes("Quantity") && (
                <PDFTableHead>Quantity</PDFTableHead>
              )}
            </PDFTableHeaderRow>
            {reports?.map((report) => (
              <PDFTableRow key={report.idx}>
                <PDFTableCell flexValue="1 1 15%">
                  {report?.name || PDF_FALLBACK_TEXT}
                </PDFTableCell>
                {pdfProps.columns.includes("Sales Price") && (
                  <PDFTableCell>
                    {report?.sales_price
                      ? currencyPositionFormatter(report.sales_price)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                )}
                {pdfProps.columns.includes("Purchase Price") && (
                  <PDFTableCell>
                    {report?.purchase_price
                      ? currencyPositionFormatter(report.purchase_price)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                )}
                {pdfProps.columns.includes("MRP") && (
                  <PDFTableCell>
                    {report?.market_price
                      ? currencyPositionFormatter(report.market_price)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                )}
                {pdfProps.columns.includes("Wholesale Price") && (
                  <PDFTableCell>
                    {report?.wholesale_price
                      ? currencyPositionFormatter(report.wholesale_price)
                      : PDF_FALLBACK_TEXT}
                  </PDFTableCell>
                )}

                {pdfProps.columns.includes("Quantity") && (
                  <PDFTableCell>
                    {report?.quantity
                      ? `${quantityFormatter(report.quantity)} ${report.unit ?? ""}`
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
